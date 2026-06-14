import type { EnemyStats } from '../../data/enemies';
import type { SpiritRarityTier } from '../../types/spirit';
import type { EnemySpeechDef } from '../../types/encounter';
import { SEED_ENEMIES } from '../../data/enemies';
import { getSpiritDefinition } from '../../data/spiritDefinitions';
import { computeStatsAtLevel } from './spiritInstanceFactory';
import { useGeneratedSpiritStore } from '../../stores/generatedSpiritStore';
import { getSpiritOverride } from '../../stores/spiritEditStore';
import { getActiveEditorEncounter, activeTeamHasSpirit } from '../../stores/editorEncounterStore';

// Phase 92 — when the enemy belongs to the editor encounter currently in battle, map its
// authored battle dialogue onto the EnemySpeechDef the battle UI reads (via getEnemyStats).
function editorSpeechFor(enemyId: string): EnemySpeechDef | undefined {
  if (!activeTeamHasSpirit(enemyId)) return undefined;
  const d = getActiveEditorEncounter()?.battleDialogue;
  if (!d) return undefined;
  if (!(d.battleStart?.length || d.lowHp?.length || d.useSpecial?.length || d.bossPhaseChange?.length || d.defeat?.length)) return undefined;
  return {
    onBattleStart: d.battleStart,
    onPlayerAttack: d.lowHp,
    onEnemyAttack: d.useSpecial,
    onPhaseTwoEnter: d.bossPhaseChange,
    onPhaseThreeEnter: d.bossPhaseChange,
    onDefeat: d.defeat,
  };
}
function withSpeech(enemyId: string, stats: EnemyStats): EnemyStats {
  const speech = editorSpeechFor(enemyId);
  return speech ? { ...stats, speechDef: speech } : stats;
}

// Phase 43 — encounter level used to derive stats for spirit without a hand-tuned
// SEED_ENEMIES entry. Deterministic per rarity so repeated calls are stable.
const RARITY_ENCOUNTER_LEVEL: Record<SpiritRarityTier, number> = {
  common: 3, uncommon: 5, rare: 8, epic: 12, legendary: 16, mythic: 18, hidden: 14,
};

// The encounter level used for stats + exp scaling: generated spirit carry an
// explicit level (matches the zone); hand-authored ones map from rarity.
export function getEnemyLevel(enemyId: string): number {
  const def = getSpiritDefinition(enemyId);
  return (
    useGeneratedSpiritStore.getState().encounterLevels[enemyId] ??
    (def ? RARITY_ENCOUNTER_LEVEL[def.rarityTier] : undefined) ??
    5
  );
}

// Resolve battle stats for any enemy id: prefer the hand-tuned table, otherwise
// derive from the spirit's definition so any of the 62 spirit can be fought.
export function getEnemyStats(enemyId: string, levelOverride?: number): EnemyStats | null {
  const seeded = SEED_ENEMIES[enemyId];

  // Phase C: an explicit level (e.g. an Edit-Mode placed spirit) always derives from the
  // definition at that level, even over a hand-tuned SEED_ENEMIES entry.
  if (levelOverride !== undefined) {
    const def = getSpiritDefinition(enemyId);
    if (!def) return seeded ?? null;
    const stats = computeStatsAtLevel(def, levelOverride);
    return withSpeech(enemyId, {
      displayName: def.commonEnglishName || def.romajiName || enemyId,
      playerSkillName: 'Strike',
      maxHp: stats.hp,
      attack: stats.attack,
      defense: stats.defense,
      expReward: 20 + levelOverride * 6,
    });
  }

  // Phase B: a hand-tuned SEED_ENEMIES entry normally wins, but if the spirit editor
  // has overridden baseStats we derive from the (merged) definition so edits show in battle.
  const hasStatOverride = !!getSpiritOverride(enemyId)?.baseStats;
  if (seeded && !hasStatOverride) return withSpeech(enemyId, seeded);

  const def = getSpiritDefinition(enemyId);
  if (!def) return seeded ? withSpeech(enemyId, seeded) : null;

  // Phase 57: generated spirit carry an explicit encounter level (matches the zone);
  // hand-authored ones fall back to the rarity→level map.
  const level =
    useGeneratedSpiritStore.getState().encounterLevels[enemyId] ??
    RARITY_ENCOUNTER_LEVEL[def.rarityTier] ??
    5;
  const stats = computeStatsAtLevel(def, level);
  return withSpeech(enemyId, {
    displayName: def.commonEnglishName || def.romajiName || enemyId,
    playerSkillName: 'Strike',
    maxHp: stats.hp,
    attack: stats.attack,
    defense: stats.defense,
    expReward: 20 + level * 6,
  });
}
