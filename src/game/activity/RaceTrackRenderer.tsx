import { Text } from '@react-three/drei';
import { useActivityStore } from '../../stores/activityStore';
import { getActivityDefinition } from '../../data/activities';
import { getRaceConfig } from '../../data/raceActivities';
import type { Vec3 } from '../../types/activity';

// Phase 78 — stub track decoration for a running race: blue speed-boost zones,
// red slow zones, amber item boxes. Checkpoints/start/finish are drawn by the
// Phase 77 ActivityArenaRenderer; racer markers by ActivityParticipantRenderer.

function ZoneRing({ p, color }: { p: Vec3; color: string }) {
  return (
    <mesh position={[p.x, 0.07, p.z]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[1.4, 2.2, 32]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} transparent opacity={0.7} depthWrite={false} />
    </mesh>
  );
}

export function RaceTrackRenderer() {
  const active = useActivityStore((s) => s.activeActivity);
  if (!active || !active.raceState) return null;
  const def = getActivityDefinition(active.definitionId);
  const config = def?.raceConfigId ? getRaceConfig(def.raceConfigId) : undefined;
  if (!config) return null;

  return (
    <group>
      {config.speedBoostZones.map((p, i) => (
        <ZoneRing key={`boost-${i}`} p={p} color="#38bdf8" />
      ))}
      {config.slowZones.map((p, i) => (
        <ZoneRing key={`slow-${i}`} p={p} color="#ef4444" />
      ))}
      {config.itemBoxPositions.map((p, i) => (
        <group key={`box-${i}`} position={[p.x, 0.5, p.z]}>
          <mesh>
            <boxGeometry args={[0.6, 0.6, 0.6]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.4} />
          </mesh>
          <Text position={[0, 0.7, 0]} fontSize={0.3} color="#fde68a" anchorX="center" anchorY="middle">?</Text>
        </group>
      ))}
    </group>
  );
}
