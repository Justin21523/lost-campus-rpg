import { Text } from '@react-three/drei';
import { useWorldDebug } from '../../debug/useWorldDebug';
import type { OutdoorSpawnPoint } from '../../../types/outdoor';

interface OutdoorSpawnRendererProps {
  spawns: OutdoorSpawnPoint[];
}

// Lightweight visual placeholders for outdoor NPC / yokai spawn points
// (non-interactive, like the indoor placements — no dialogue coupling).
export const OutdoorSpawnRenderer = ({ spawns }: OutdoorSpawnRendererProps) => {
  const { showOutdoorSpawns } = useWorldDebug();
  return (
    <>
      {spawns.map((s) => (
        <group key={s.id} position={s.position}>
          {s.kind === 'npc' ? (
            <mesh castShadow position={[0, 1, 0]}>
              <capsuleGeometry args={[0.45, 1, 4, 8]} />
              <meshStandardMaterial color={s.color} />
            </mesh>
          ) : (
            <mesh castShadow position={[0, 0.8, 0]}>
              <octahedronGeometry args={[0.5, 0]} />
              <meshStandardMaterial color={s.color} emissive={s.color} emissiveIntensity={0.5} />
            </mesh>
          )}
          <Text
            position={[0, s.kind === 'npc' ? 2.3 : 1.7, 0]}
            fontSize={0.28}
            color={s.kind === 'npc' ? 'white' : s.color}
            outlineWidth={0.02}
            outlineColor="#000"
            anchorX="center"
            anchorY="middle"
          >
            {s.name}
          </Text>
          {showOutdoorSpawns && (
            <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.7, 0.95, 24]} />
              <meshBasicMaterial color={s.kind === 'npc' ? '#38bdf8' : '#a78bfa'} transparent opacity={0.7} />
            </mesh>
          )}
        </group>
      ))}
    </>
  );
};
