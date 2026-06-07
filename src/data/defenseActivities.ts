import type { DefenseZoneConfig } from '../types/activityDefense';
import { getEditorDefenseConfig } from '../stores/editorActivityStore';
import type { Vec3 } from '../types/activity';

// Phase 81 — defense zone configs. Spawn points ring the core; all tuning is
// system-controlled.

const CORE = { x: 0, y: 0, z: 8 };
const SPAWN_RADIUS = 13;
function spawnRing(count: number): Vec3[] {
  const pts: Vec3[] = [];
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2;
    pts.push({ x: CORE.x + Math.cos(a) * SPAWN_RADIUS, y: 0, z: CORE.z + Math.sin(a) * SPAWN_RADIUS });
  }
  return pts;
}

export const DEFENSE_CONFIGS: Record<string, DefenseZoneConfig> = {
  defense_courtyard: {
    id: 'defense_courtyard',
    arenaConfigId: 'arena_courtyard_defense',
    coreHp: 200,
    corePosition: { ...CORE },
    waveCount: 3,
    enemiesPerWave: 4,
    spawnPoints: spawnRing(6),
    enemyPoolIds: ['yokai_roughraff_placeholder', 'yokai_shadow_moth_placeholder', 'yokai_midnight_fox_001'],
    eliteEnemyPoolIds: ['yokai_blade_oni_001'],
    eliteChance: 0.2,
    waveIntervalSeconds: 8,
    durationSeconds: 90,
    repairAllowed: true,
    buildableTraps: false,
    enemyHpScale: 0.4,
    moveSpeed: 2.8,
    enemyCoreDamage: 8,
    enemyAttackCooldownMs: 1200,
    enemyAttackRange: 1.6,
    friendlyAttackRange: 1.6,
    friendlyAttackCooldownMs: 700,
    friendlyDamageScale: 1.1,
    roleBonuses: {
      tauntRadius: 6,
      repairPerSec: 5,
      guardianReduction: 0.4,
      attackerMult: 1.4,
    },
  },
};

export function getDefenseConfig(id: string): DefenseZoneConfig | undefined {
  return DEFENSE_CONFIGS[id] ?? getEditorDefenseConfig(id);
}
