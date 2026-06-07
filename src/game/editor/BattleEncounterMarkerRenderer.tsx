import { useEffect } from 'react';
import { Text } from '@react-three/drei';
import { useUiStore } from '../../stores/uiStore';
import { useEditorEncounterStore } from '../../stores/editorEncounterStore';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { useSceneEditStore } from '../../stores/sceneEditStore';
import { EditablePlacement, ProxyBox } from '../edit/EditablePlacement';
import { objKey } from '../edit/sceneEditMerge';
import type { EditorEncounter } from '../../types/editorEncounter';

// Phase 92 / Phase 101 — edit-mode world marker for each editor battle encounter. Now a full
// EditablePlacement so the encounter's marker can be selected, moved with the gizmo, and
// deleted exactly like other editable objects. If the encounter links a battleTrigger, the
// marker also floats above that trigger for context; the trigger still drives runtime spawn.

const EncounterMarkerVisual = ({ enc, count }: { enc: EditorEncounter; count: number }) => (
  <group>
    <mesh>
      <octahedronGeometry args={[0.32]} />
      <meshBasicMaterial color="#ef4444" />
    </mesh>
    <Text position={[0, 0.55, 0]} fontSize={0.22} color="#fecaca" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000000">
      {`⚔ ${enc.displayName} · ${count}`}
    </Text>
  </group>
);

export const BattleEncounterMarkerRenderer = ({ areaId }: { areaId: string }) => {
  const editMode = useUiStore((s) => s.editMode);
  const encounters = useEditorEncounterStore((s) => s.encounters);
  const selectEncounter = useEditorEncounterStore((s) => s.selectEncounter);
  const removeEncounter = useEditorEncounterStore((s) => s.removeEncounter);
  const triggers = useEditorTriggerStore((s) => s.triggers);
  const selectedKey = useSceneEditStore((s) => s.selectedKey);
  const deleted = useSceneEditStore((s) => s.deleted);
  const areaEncounters = encounters.filter((e) => e.zoneId === areaId);

  // Bridge: viewport gizmo selection → open the encounter in its Hub panel.
  useEffect(() => {
    if (!selectedKey) return;
    const parts = selectedKey.split('#');
    if (parts[1] === 'encounter' && encounters.some((e) => e.id === parts[2])) selectEncounter(parts[2]);
  }, [selectedKey, encounters, selectEncounter]);

  // Bridge: gizmo delete → remove the encounter for real.
  useEffect(() => {
    for (const e of encounters) {
      if (deleted[objKey(e.zoneId, 'encounter', e.id)]) removeEncounter(e.id);
    }
  }, [deleted, encounters, removeEncounter]);

  if (!editMode) return null;

  return (
    <>
      {areaEncounters.map((e) => {
        // Prefer the encounter's own marker position; else float above a linked trigger.
        const linked = e.triggerId ? triggers.find((t) => t.id === e.triggerId) : undefined;
        const base = e.position
          ?? (linked ? [linked.position[0], linked.position[1] + (linked.size[1] ?? 3) + 1, linked.position[2]] as [number, number, number] : [0, 1, 0] as [number, number, number]);
        return (
          <EditablePlacement
            key={e.id}
            objKey={objKey(areaId, 'encounter', e.id)}
            basePosition={base}
            proxy={<ProxyBox size={[1, 1, 1]} color="#ef4444" />}
            editVisual={<EncounterMarkerVisual enc={e} count={e.enemyTeam.length} />}
            render={() => null}
          />
        );
      })}
    </>
  );
};
