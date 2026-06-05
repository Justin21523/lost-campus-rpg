import type { EnemyStats } from '../../data/enemies';
import type { YokaiRarityTier } from '../../types/yokai';
import { SEED_ENEMIES } from '../../data/enemies';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { computeStatsAtLevel } from './yokaiInstanceFactory';

// Phase 43 — encounter level used to derive stats for yokai without a hand-tuned
// SEED_ENEMIES entry. Deterministic per rarity so repeated calls are stable.
const RARITY_ENCOUNTER_LEVEL: Record<YokaiRarityTier, number> = {
  common: 3, uncommon: 5, rare: 8, epic: 12, legendary: 16, mythic: 18, hidden: 14,
};

// Resolve battle stats for any enemy id: prefer the hand-tuned table, otherwise
// derive from the yokai's definition so any of the 62 yokai can be fought.
export function getEnemyStats(enemyId: string): EnemyStats | null {
  const seeded = SEED_ENEMIES[enemyId];
  if (seeded) return seeded;

  const def = getYokaiDefinition(enemyId);
  if (!def) return null;

  const level = RARITY_ENCOUNTER_LEVEL[def.rarityTier] ?? 5;
  const stats = computeStatsAtLevel(def, level);
  return {
    displayName: def.commonEnglishName || def.romajiName || enemyId,
    playerSkillName: 'Strike',
    maxHp: stats.hp,
    attack: stats.attack,
    defense: stats.defense,
    expReward: 20 + level * 6,
  };
}
