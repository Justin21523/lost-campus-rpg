import type { StatKey, SpiritDefinition, SpiritInstance, SpiritStats } from '../../types/spirit';
import type { SpiritLevelUpResult } from '../../types/spiritProgression';
import { getSpiritDefinition } from '../../data/spiritDefinitions';
import { expToReachLevel, getSpiritGrowthProfile, levelForExp } from '../../data/spiritGrowthProfiles';
import { getSpiritSkill } from '../../data/spiritSkills';
import { skillsKnownAtLevel } from '../../data/spiritSkillUnlockRules';

// Phase 32 — build a concrete SpiritInstance from a static SpiritDefinition.

// Stats at a given level = baseStats + growthPerLevel * (level - 1).
export function computeStatsAtLevel(def: SpiritDefinition, level: number): SpiritStats {
  const out: SpiritStats = { ...def.baseStats };
  const growth = getSpiritGrowthProfile(def.growthProfileId);
  if (growth) {
    const levels = Math.max(0, level - 1);
    (Object.keys(growth.statGrowthPerLevel) as StatKey[]).forEach((key) => {
      out[key] += (growth.statGrowthPerLevel[key] ?? 0) * levels;
    });
  }
  return out;
}

const skillRequiredLevel = (id: string): number => getSpiritSkill(id)?.requiredLevel ?? 1;

// All skill ids an instance of `def` should know at `level` (own skills + unlock rules).
export function skillsForInstanceAtLevel(def: SpiritDefinition, level: number): string[] {
  return skillsKnownAtLevel(def, level, skillRequiredLevel);
}

// Phase 36 — pure exp/level engine. Adds `amount` to an instance's cumulative exp,
// derives the new level (never demotes), recomputes stats, learns newly-unlocked
// skills, and returns both the patch to apply and a level-up summary.
export function applyExpToInstance(
  inst: SpiritInstance,
  amount: number,
): { patch: Partial<SpiritInstance>; result: SpiritLevelUpResult } | null {
  const def = getSpiritDefinition(inst.spiritId);
  const growth = def ? getSpiritGrowthProfile(def.growthProfileId) : undefined;
  if (!def || !growth) return null;

  const fromLevel = inst.level;
  const newExp = Math.max(0, inst.exp + amount);
  const toLevel = Math.max(fromLevel, levelForExp(growth, newExp));
  const leveledUp = toLevel > fromLevel;

  const fromStats = computeStatsAtLevel(def, fromLevel);
  const toStats = computeStatsAtLevel(def, toLevel);
  const statDelta: Partial<SpiritStats> = {};
  (Object.keys(toStats) as StatKey[]).forEach((k) => {
    const d = toStats[k] - fromStats[k];
    if (d !== 0) statDelta[k] = d;
  });

  const known = skillsForInstanceAtLevel(def, toLevel);
  const newlyLearnedSkillIds = known.filter((id) => !inst.learnedSkillIds.includes(id));
  const learnedSkillIds = newlyLearnedSkillIds.length > 0
    ? [...inst.learnedSkillIds, ...newlyLearnedSkillIds]
    : inst.learnedSkillIds;

  const patch: Partial<SpiritInstance> = {
    exp: newExp,
    level: toLevel,
    learnedSkillIds,
    // Level up fully heals to the new max HP; otherwise leave current HP as-is.
    currentHp: leveledUp ? toStats.hp : inst.currentHp,
  };

  const result: SpiritLevelUpResult = {
    instanceId: inst.instanceId,
    spiritId: inst.spiritId,
    fromLevel,
    toLevel,
    leveledUp,
    isMaxLevel: toLevel >= growth.maxLevel,
    statDelta,
    newlyLearnedSkillIds,
  };

  return { patch, result };
}

function newInstanceId(definitionId: string): string {
  const rand = Math.floor(Math.random() * 1e9).toString(36);
  return `inst_${definitionId}_${Date.now().toString(36)}_${rand}`;
}

interface CreateInstanceOptions {
  level?: number;
  obtainedFrom?: string;
  nickname?: string;
}

export function createSpiritInstance(
  definitionId: string,
  options: CreateInstanceOptions = {},
): SpiritInstance | null {
  const def = getSpiritDefinition(definitionId);
  if (!def) return null;

  const growth = getSpiritGrowthProfile(def.growthProfileId);
  const level = Math.max(1, Math.min(options.level ?? 1, growth?.maxLevel ?? 50));
  const stats = computeStatsAtLevel(def, level);
  // Skills met at this level (own skills + unlock rules) are learned on recruit.
  const learnedSkillIds = skillsForInstanceAtLevel(def, level);
  // exp is cumulative-from-level-1 so it stays consistent with levelForExp().
  const exp = growth ? expToReachLevel(growth, level) : 0;

  return {
    instanceId: newInstanceId(definitionId),
    spiritId: definitionId,
    nickname: options.nickname,
    level,
    exp,
    friendshipLevel: 1,
    friendshipExp: 0,
    currentHp: stats.hp,
    learnedSkillIds,
    unlockedPassiveIds: [...def.passiveAbilityIds], // prototype: passives available on recruit
    status: 'idle',
    assignmentStatus: { assignedTo: 'none', slotIndex: null },
    obtainedAt: new Date().toISOString(),
    obtainedFrom: options.obtainedFrom ?? 'recruit',
    isFavorite: false,
  };
}
