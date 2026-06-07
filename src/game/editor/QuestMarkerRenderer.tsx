import { Text } from '@react-three/drei';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { useUiStore } from '../../stores/uiStore';
import { useEditorQuestStore } from '../../stores/editorQuestStore';
import { useQuestStore } from '../../stores/questStore';
import { useFlagStore } from '../../stores/flagStore';
import { listEditorQuestMarkers, type EditorQuestMarker } from '../quest/editorQuestToQuest';
import { notifyYokaiQuestProgress } from '../quest/yokaiQuestTracker';

// Phase 101 — renders quest markers for active editor quests in this area (a floating diamond +
// label), and a proximity sensor for reachLocation objectives that marks them reached. In edit
// mode it also shows markers for the currently selected quest so you can see where you placed them.

const Marker = ({ m, dim }: { m: EditorQuestMarker; dim?: boolean }) => (
  <group position={m.position}>
    <mesh position={[0, 1.2, 0]} rotation={[0, Math.PI / 4, 0]}>
      <octahedronGeometry args={[0.3]} />
      <meshBasicMaterial color={m.done ? '#4ade80' : '#fbbf24'} transparent opacity={dim ? 0.5 : 0.95} />
    </mesh>
    <Text position={[0, 1.8, 0]} fontSize={0.22} color={m.done ? '#bbf7d0' : '#fde68a'} anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000000">
      {m.done ? `✓ ${m.label}` : m.label}
    </Text>
  </group>
);

const ReachSensor = ({ m }: { m: EditorQuestMarker }) => {
  if (!m.reachId || m.done) return null;
  const [x, y, z] = m.position;
  return (
    <RigidBody type="fixed" colliders={false} position={[x, y, z]}>
      <CuboidCollider
        args={[1.5, 1.5, 1.5]}
        position={[0, 1, 0]}
        sensor
        onIntersectionEnter={() => {
          useFlagStore.getState().setFlag(`reached_${m.reachId}`);
          notifyYokaiQuestProgress();
        }}
      />
    </RigidBody>
  );
};

export const QuestMarkerRenderer = ({ areaId }: { areaId: string }) => {
  const editMode = useUiStore((s) => s.editMode);
  // subscribe so markers refresh as quests/objectives change
  useEditorQuestStore((s) => s.quests);
  useQuestStore((s) => s.quests);
  const selectedId = useEditorQuestStore((s) => s.selectedQuestId);

  const active = listEditorQuestMarkers(areaId);
  const activeIds = new Set(active.map((m) => m.objectiveId));

  // Authoring aid: in edit mode, also show the selected quest's markers in this area.
  const authoring: EditorQuestMarker[] = [];
  if (editMode && selectedId) {
    const eq = useEditorQuestStore.getState().quests.find((q) => q.id === selectedId);
    for (const o of eq?.objectives ?? []) {
      if (!o.markerPosition || activeIds.has(o.id)) continue;
      const inArea = o.relatedAreaId ? o.relatedAreaId === areaId : eq!.relatedAreaIds.includes(areaId) || eq!.relatedAreaIds.length === 0;
      if (inArea) authoring.push({ questId: eq!.id, objectiveId: o.id, position: o.markerPosition, label: o.description?.trim() || o.type, done: false });
    }
  }

  return (
    <>
      {active.map((m) => (
        <group key={m.objectiveId}>
          <Marker m={m} />
          {!editMode && <ReachSensor m={m} />}
        </group>
      ))}
      {authoring.map((m) => <Marker key={`auth-${m.objectiveId}`} m={m} dim />)}
    </>
  );
};
