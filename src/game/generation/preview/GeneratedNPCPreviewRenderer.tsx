import { Text } from '@react-three/drei';
import type { GeneratedNPCDraft } from '../../../types/generatedWorld';
import { useWorldPreviewStore } from '../../../stores/worldPreviewStore';
import { useGeneratedRenderMode } from './renderContext';

// Phase 51 — capsule placeholder for a generated NPC. Self-contained: does NOT
// use the official NpcPlaceholder (which looks up SEED_NPCS that generated NPCs
// are not part of). A quest indicator floats above NPCs that start a quest.
export const GeneratedNPCPreviewRenderer = ({ npc }: { npc: GeneratedNPCDraft }) => {
  const { runtime } = useGeneratedRenderMode();
  const overlayLabels = useWorldPreviewStore((s) => s.overlays.npcLabels);
  const showLabels = runtime ? true : overlayLabels;
  const [x, y, z] = npc.position;

  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 1, 0]} castShadow>
        <capsuleGeometry args={[0.4, 1, 4, 8]} />
        <meshStandardMaterial color="#f472b6" />
      </mesh>

      {npc.questId && (
        <Text
          position={[0, 2.5, 0]}
          fontSize={0.5}
          color="#fbbf24"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.02}
          outlineColor="#000000"
        >
          !
        </Text>
      )}

      {showLabels && (
        <Text
          position={[0, 2, 0]}
          fontSize={0.32}
          color="#fbcfe8"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.015}
          outlineColor="#000000"
        >
          {`${npc.name} · ${npc.role}`}
        </Text>
      )}
    </group>
  );
};
