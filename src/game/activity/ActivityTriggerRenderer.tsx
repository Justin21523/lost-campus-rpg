import { Text } from '@react-three/drei';
import { useActivityStore } from '../../stores/activityStore';
import { usePlayerStore } from '../../stores/playerStore';
import { getActivityArena } from '../../data/activityArenas';

// Phase 77/84 — in-world stub markers for the activities available in the CURRENT
// zone. Purely visual (the debug panel / director starts them); markers are laid
// out in a row so several activities in one zone don't overlap.

const TYPE_COLOR: Record<string, string> = {
  race: '#f97316',
  enemyRush: '#ef4444',
  collectionRush: '#34d399',
  hideAndSeek: '#a78bfa',
  defenseZone: '#38bdf8',
  bossPreparation: '#fbbf24',
};

export function ActivityTriggerRenderer() {
  const available = useActivityStore((s) => s.availableActivities);
  const active = useActivityStore((s) => s.activeActivity);
  const areaId = usePlayerStore((s) => s.currentAreaId);
  if (active) return null; // hide markers while an activity is live

  const here = available.filter((def) => def.zoneId === areaId);
  if (here.length === 0) return null;

  return (
    <group>
      {here.map((def, i) => {
        const arena = getActivityArena(def.arenaConfigId);
        const start = arena?.startPositions[0] ?? { x: 0, y: 0, z: 4 };
        const x = start.x + (i - (here.length - 1) / 2) * 2.6;
        const color = TYPE_COLOR[def.activityType] ?? '#f97316';
        return (
          <group key={def.id} position={[x, 0, start.z - 2]}>
            <mesh position={[0, 0.9, 0]}>
              <icosahedronGeometry args={[0.4, 0]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} transparent opacity={0.85} />
            </mesh>
            <Text position={[0, 1.7, 0]} fontSize={0.24} color="#fed7aa" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000000" maxWidth={4}>
              {`◆ ${def.title}`}
            </Text>
          </group>
        );
      })}
    </group>
  );
}
