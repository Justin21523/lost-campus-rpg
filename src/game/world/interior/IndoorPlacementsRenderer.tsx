import { Text } from '@react-three/drei';
import type {
  IndoorNPCPlacement,
  IndoorQuestMarker,
  IndoorYokaiPlacement,
} from '../../../types/interior';
import { YokaiRenderer } from '../../yokai/YokaiRenderer';

interface IndoorPlacementsRendererProps {
  npcs: IndoorNPCPlacement[];
  yokai: IndoorYokaiPlacement[];
  questMarkers: IndoorQuestMarker[];
}

// Lightweight visual placeholders for indoor NPCs, yokai and quest markers.
// They are intentionally non-interactive (no dialogue coupling) so the indoor
// content can grow without touching the NPC/dialogue data.
export const IndoorPlacementsRenderer = ({
  npcs,
  yokai,
  questMarkers,
}: IndoorPlacementsRendererProps) => (
  <>
    {npcs.map((npc) => (
      <group key={npc.id} position={npc.position}>
        <mesh castShadow position={[0, 1, 0]}>
          <capsuleGeometry args={[0.45, 1, 4, 8]} />
          <meshStandardMaterial color={npc.color} />
        </mesh>
        <Text position={[0, 2.3, 0]} fontSize={0.3} color="white" outlineWidth={0.02} outlineColor="#000" anchorX="center" anchorY="middle">
          {npc.name}
        </Text>
        {npc.hint && (
          <Text position={[0, 1.9, 0]} fontSize={0.2} color="#fde68a" anchorX="center" anchorY="middle" maxWidth={4}>
            {npc.hint}
          </Text>
        )}
      </group>
    ))}

    {yokai.map((y) => (
      <group key={y.id} position={[y.position[0], y.position[1] + 0.8, y.position[2]]}>
        <YokaiRenderer yokaiId={y.yokaiId} purpose="field" colorOverride={y.color} labelOverride={y.name} />
      </group>
    ))}

    {questMarkers.map((q) => (
      <group key={q.id} position={q.position}>
        <mesh position={[0, 2, 0]} rotation={[0, Math.PI / 4, Math.PI / 4]}>
          <boxGeometry args={[0.4, 0.4, 0.4]} />
          <meshStandardMaterial
            color={q.color ?? '#facc15'}
            emissive={q.color ?? '#facc15'}
            emissiveIntensity={0.7}
          />
        </mesh>
        <Text position={[0, 2.7, 0]} fontSize={0.24} color="#fef08a" outlineWidth={0.02} outlineColor="#000" anchorX="center" anchorY="middle" maxWidth={5}>
          {q.title}
        </Text>
      </group>
    ))}
  </>
);
