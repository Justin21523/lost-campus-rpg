import type { EnemyRushConfig } from '../types/activityEnemyRush';
import { getEditorRushConfig } from '../stores/editorActivityStore';
import type { Vec3 } from '../types/activity';

// Phase 79 — enemy rush configs. Spawn points form a ring around the arena
// centre; the simulation reads these directly. All tuning is system-controlled.

const RUSH_CENTER = { x: 0, z: 6 };
const RUSH_RADIUS = 11;
function spawnRing(count: number): Vec3[] {
  const pts: Vec3[] = [];
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2;
    pts.push({ x: RUSH_CENTER.x + Math.cos(a) * RUSH_RADIUS, y: 0, z: RUSH_CENTER.z + Math.sin(a) * RUSH_RADIUS });
  }
  return pts;
}

export const ENEMY_RUSH_CONFIGS: Record<string, EnemyRushConfig> = {
  rush_courtyard: {
    id: 'rush_courtyard',
    arenaConfigId: 'arena_courtyard_rush',
    durationSeconds: 60,
    enemySpawnPoints: spawnRing(8),
    maxActiveEnemies: 5,
    spawnIntervalSeconds: 1.5,
    enemyPoolIds: ['yokai_roughraff_placeholder', 'yokai_shadow_moth_placeholder', 'yokai_midnight_fox_001'],
    eliteEnemyPoolIds: ['yokai_blade_oni_001', 'yokai_stone_guardian_001'],
    eliteChance: 0.22,
    scoreRules: { normal: 10, elite: 30, comboStep: 2 },
    comboRules: { windowMs: 3000 },
    friendlyAttackRange: 1.6,
    friendlyAttackCooldownMs: 700,
    friendlyDamageScale: 1.1,
    enemyAttackRange: 1.4,
    enemyAttackCooldownMs: 1100,
    moveSpeed: 3.2,
    enemyHpScale: 0.4,
  },
};

export function getEnemyRushConfig(id: string): EnemyRushConfig | undefined {
  return ENEMY_RUSH_CONFIGS[id] ?? getEditorRushConfig(id);
}
