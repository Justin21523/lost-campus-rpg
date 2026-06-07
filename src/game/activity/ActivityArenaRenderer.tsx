import { Text } from '@react-three/drei';
import { useActivityStore } from '../../stores/activityStore';
import { getActivityArena } from '../../data/activityArenas';
import type { Vec3 } from '../../types/activity';

// Phase 77 — stub arena visualization for the active activity. All primitive
// placeholders: transparent bounds box, green start line, yellow finish line,
// checkpoint rings, and spawn markers. Replaced by real arena art in a later phase.

const v = (p: Vec3): [number, number, number] => [p.x, p.y, p.z];

export function ActivityArenaRenderer() {
  const active = useActivityStore((s) => s.activeActivity);
  if (!active) return null;
  const arena = getActivityArena(active.arenaConfigId);
  if (!arena) return null;

  return (
    <group>
      {/* Bounds box (transparent) */}
      <mesh position={v(arena.bounds.center)}>
        <boxGeometry args={[arena.bounds.size.x, arena.bounds.size.y, arena.bounds.size.z]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.06} depthWrite={false} />
      </mesh>

      {/* Debug label floating above the arena */}
      <Text
        position={[arena.bounds.center.x, arena.bounds.center.y + arena.bounds.size.y, arena.bounds.center.z]}
        fontSize={0.5}
        color="#bae6fd"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        {arena.debugLabel}
      </Text>

      {/* Start line (green) — derived from the first start position */}
      {arena.startPositions[0] && (
        <mesh position={[0, 0.05, arena.startPositions[0].z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[arena.bounds.size.x, 0.5]} />
          <meshStandardMaterial color="#22c55e" emissive="#16a34a" emissiveIntensity={0.5} transparent opacity={0.85} depthWrite={false} />
        </mesh>
      )}

      {/* Finish line (yellow) */}
      {arena.finishLinePosition && (
        <mesh position={[0, 0.05, arena.finishLinePosition.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[arena.bounds.size.x, 0.5]} />
          <meshStandardMaterial color="#facc15" emissive="#eab308" emissiveIntensity={0.6} transparent opacity={0.9} depthWrite={false} />
        </mesh>
      )}

      {/* Checkpoints (cyan rings) */}
      {arena.checkpointPositions.map((c, i) => (
        <mesh key={`cp-${i}`} position={[c.x, 0.06, c.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.7, 0.95, 28]} />
          <meshStandardMaterial color="#a78bfa" emissive="#7c3aed" emissiveIntensity={0.4} transparent opacity={0.8} depthWrite={false} />
        </mesh>
      ))}

      {/* Item spawn markers (amber) */}
      {arena.itemSpawnPoints.map((p, i) => (
        <mesh key={`item-${i}`} position={[p.x, 0.3, p.z]}>
          <octahedronGeometry args={[0.25, 0]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.5} />
        </mesh>
      ))}

      {/* Enemy spawn markers (red) */}
      {arena.enemySpawnPoints.map((p, i) => (
        <mesh key={`enemy-${i}`} position={[p.x, 0.4, p.z]}>
          <coneGeometry args={[0.3, 0.7, 6]} />
          <meshStandardMaterial color="#ef4444" emissive="#b91c1c" emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>
  );
}
