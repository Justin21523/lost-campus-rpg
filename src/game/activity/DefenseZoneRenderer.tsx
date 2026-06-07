import { Text } from '@react-three/drei';
import { useActivityStore } from '../../stores/activityStore';
import { getDefenseConfig } from '../../data/defenseActivities';
import { getActivityDefinition } from '../../data/activities';
import type { ActiveEnemy } from '../../types/activityEnemyRush';

// Phase 81 — defense-zone stubs: the core (cylinder + HP bar + label), enemies
// (red cone / purple elite sphere), and faint spawn-point markers. Friendlies are
// drawn by the Phase 77 ActivityParticipantRenderer.

function EnemyStub({ e }: { e: ActiveEnemy }) {
  if (!e.alive) return null;
  return (
    <mesh position={[e.position.x, 0.7, e.position.z]} castShadow>
      {e.isElite ? <sphereGeometry args={[0.6, 16, 16]} /> : <coneGeometry args={[0.5, 1.2, 6]} />}
      <meshStandardMaterial color={e.color} emissive={e.color} emissiveIntensity={e.isElite ? 0.4 : 0.2} />
    </mesh>
  );
}

export function DefenseZoneRenderer() {
  const active = useActivityStore((s) => s.activeActivity);
  if (!active || !active.defenseState) return null;
  const ds = active.defenseState;
  const def = getActivityDefinition(active.definitionId);
  const config = def?.defenseConfigId ? getDefenseConfig(def.defenseConfigId) : undefined;
  const hpFrac = Math.max(0, Math.min(1, ds.coreHp / ds.coreMaxHp));
  const coreColor = hpFrac > 0.5 ? '#38bdf8' : hpFrac > 0.25 ? '#fbbf24' : '#ef4444';

  return (
    <group>
      {/* Core */}
      <group position={[ds.corePosition.x, 0, ds.corePosition.z]}>
        <mesh position={[0, 1, 0]} castShadow>
          <cylinderGeometry args={[1.1, 1.3, 2, 8]} />
          <meshStandardMaterial color={coreColor} emissive={coreColor} emissiveIntensity={0.45} />
        </mesh>
        {/* HP bar */}
        <mesh position={[0, 2.6, 0]}>
          <planeGeometry args={[2.4, 0.2]} />
          <meshBasicMaterial color="#1f2937" />
        </mesh>
        <mesh position={[-1.2 + (2.4 * hpFrac) / 2, 2.6, 0.01]}>
          <planeGeometry args={[2.4 * hpFrac, 0.16]} />
          <meshBasicMaterial color={coreColor} />
        </mesh>
        <Text position={[0, 3, 0]} fontSize={0.32} color="#e0f2fe" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000000">
          {`Core ${Math.round(ds.coreHp)}/${ds.coreMaxHp}`}
        </Text>
      </group>

      {/* Spawn points */}
      {config?.spawnPoints.map((p, i) => (
        <mesh key={`ds-spawn-${i}`} position={[p.x, 0.05, p.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.5, 0.7, 20]} />
          <meshStandardMaterial color="#7f1d1d" emissive="#7f1d1d" emissiveIntensity={0.25} transparent opacity={0.5} depthWrite={false} />
        </mesh>
      ))}

      {ds.enemies.map((e) => (
        <EnemyStub key={e.id} e={e} />
      ))}
    </group>
  );
}
