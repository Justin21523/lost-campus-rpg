import { Text } from '@react-three/drei';
import type { GeneratedWorldPackDraft } from '../../../types/generatedWorld';
import { useWorldPreviewStore } from '../../../stores/worldPreviewStore';
import { useGeneratedRenderMode } from './renderContext';
import { zoneCenter } from './previewHelpers';
import type { Vec3 } from './previewHelpers';

// Phase 51 — quest markers + exploration points.
// Quests carry no coordinates, so each quest marker is anchored over its
// startingNPC (fallback: first zone centre). Exploration points DO have
// positions and render as small gold diamonds. Gated by the questMarkers overlay.
export const GeneratedQuestMarkerPreviewRenderer = ({
  draft,
}: {
  draft: GeneratedWorldPackDraft;
}) => {
  const { runtime } = useGeneratedRenderMode();
  const overlayShow = useWorldPreviewStore((s) => s.overlays.questMarkers);
  const show = runtime ? true : overlayShow;
  if (!show) return null;

  const fallback: Vec3 = draft.zones[0] ? zoneCenter(draft, draft.zones[0]) : [0, 0, 0];

  return (
    <group>
      {/* Quest start markers above their starting NPC */}
      {draft.questDrafts.map((quest) => {
        const npc = quest.startingNPCId
          ? draft.npcs.find((n) => n.id === quest.startingNPCId)
          : undefined;
        const [x, y, z] = npc ? npc.position : fallback;
        return (
          <group key={quest.id} position={[x, y + 3.2, z]}>
            <mesh rotation={[0, Math.PI / 4, Math.PI / 4]}>
              <boxGeometry args={[0.4, 0.4, 0.4]} />
              <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.5} />
            </mesh>
            <Text
              position={[0, 0.7, 0]}
              fontSize={0.32}
              color="#fde68a"
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.015}
              outlineColor="#000000"
            >
              {`✦ ${quest.title}`}
            </Text>
          </group>
        );
      })}

      {/* Exploration points */}
      {draft.explorationPoints.map((ep) => {
        const [x, y, z] = ep.position;
        return (
          <group key={ep.id} position={[x, y, z]}>
            <mesh position={[0, 0.6, 0]} rotation={[0, Math.PI / 4, 0]}>
              <octahedronGeometry args={[0.4, 0]} />
              <meshStandardMaterial color="#facc15" emissive="#ca8a04" emissiveIntensity={0.5} />
            </mesh>
            <Text
              position={[0, 1.4, 0]}
              fontSize={0.28}
              color="#fef08a"
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.015}
              outlineColor="#000000"
            >
              {`◇ ${ep.label}`}
            </Text>
          </group>
        );
      })}
    </group>
  );
};
