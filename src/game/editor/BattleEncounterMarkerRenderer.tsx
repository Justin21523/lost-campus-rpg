import { Text } from '@react-three/drei';
import { useUiStore } from '../../stores/uiStore';
import { useEditorEncounterStore } from '../../stores/editorEncounterStore';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';

// Phase 92 — edit-mode marker showing which battle triggers have an encounter linked
// (rendered at the linked trigger's position). Purely visual; editing is in the Hub panel.
export const BattleEncounterMarkerRenderer = ({ areaId }: { areaId: string }) => {
  const editMode = useUiStore((s) => s.editMode);
  const encounters = useEditorEncounterStore((s) => s.encounters);
  const triggers = useEditorTriggerStore((s) => s.triggers);
  if (!editMode) return null;

  return (
    <>
      {encounters.filter((e) => e.zoneId === areaId && e.triggerId).map((e) => {
        const trigger = triggers.find((t) => t.id === e.triggerId);
        if (!trigger) return null;
        const [x, y, z] = trigger.position;
        return (
          <group key={e.id} position={[x, y + (trigger.size[1] ?? 3) + 1.0, z]}>
            <mesh>
              <octahedronGeometry args={[0.28]} />
              <meshBasicMaterial color="#ef4444" />
            </mesh>
            <Text position={[0, 0.5, 0]} fontSize={0.22} color="#fecaca" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000000">
              {`⚔ ${e.displayName} · ${e.enemyTeam.length}`}
            </Text>
          </group>
        );
      })}
    </>
  );
};
