import { Text } from '@react-three/drei';
import { useActivityStore } from '../../stores/activityStore';
import { getEnemyRushConfig } from '../../data/enemyRushActivities';
import { getActivityDefinition } from '../../data/activities';
import type { ActiveEnemy } from '../../types/activityEnemyRush';

// Phase 79 — stub enemy markers (red cone normal / purple sphere elite) + a thin
// HP bar + name, plus faint spawn-point rings. Friendlies are drawn by the
// Phase 77 ActivityParticipantRenderer (their currentPosition updates each tick).

function EnemyStub({ e }: { e: ActiveEnemy }) {
  if (!e.alive) return null;
  const hpFrac = Math.max(0, Math.min(1, e.hp / e.maxHp));
  return (
    <group position={[e.position.x, 0, e.position.z]}>
      <mesh position={[0, 0.7, 0]} castShadow>
        {e.isElite ? <sphereGeometry args={[0.6, 16, 16]} /> : <coneGeometry args={[0.5, 1.2, 6]} />}
        <meshStandardMaterial color={e.color} emissive={e.color} emissiveIntensity={e.isElite ? 0.4 : 0.2} />
      </mesh>
      {/* HP bar */}
      <mesh position={[0, 1.6, 0]}>
        <planeGeometry args={[1.2, 0.12]} />
        <meshBasicMaterial color="#1f2937" />
      </mesh>
      <mesh position={[-0.6 + (1.2 * hpFrac) / 2, 1.6, 0.01]}>
        <planeGeometry args={[1.2 * hpFrac, 0.1]} />
        <meshBasicMaterial color={e.isElite ? '#c084fc' : '#f87171'} />
      </mesh>
      <Text position={[0, 1.85, 0]} fontSize={0.22} color="#fecaca" anchorX="center" anchorY="middle" outlineWidth={0.015} outlineColor="#000000">
        {e.isElite ? `★ ${e.displayName}` : e.displayName}
      </Text>
    </group>
  );
}

export function EnemyRushRenderer() {
  const active = useActivityStore((s) => s.activeActivity);
  if (!active || !active.rushState) return null;
  const def = getActivityDefinition(active.definitionId);
  const config = def?.rushConfigId ? getEnemyRushConfig(def.rushConfigId) : undefined;

  return (
    <group>
      {/* Spawn-point rings (faint) */}
      {config?.enemySpawnPoints.map((p, i) => (
        <mesh key={`spawn-${i}`} position={[p.x, 0.05, p.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.5, 0.7, 20]} />
          <meshStandardMaterial color="#7f1d1d" emissive="#7f1d1d" emissiveIntensity={0.25} transparent opacity={0.5} depthWrite={false} />
        </mesh>
      ))}
      {active.rushState.enemies.map((e) => (
        <EnemyStub key={e.id} e={e} />
      ))}
    </group>
  );
}
