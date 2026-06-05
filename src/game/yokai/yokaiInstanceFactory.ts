import type { StatKey, YokaiDefinition, YokaiInstance, YokaiStats } from '../../types/yokai';
import type { YokaiLevelUpResult } from '../../types/yokaiProgression';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { expToReachLevel, getYokaiGrowthProfile, levelForExp } from '../../data/yokaiGrowthProfiles';
import { getYokaiSkill } from '../../data/yokaiSkills';
import { skillsKnownAtLevel } from '../../data/yokaiSkillUnlockRules';

// Phase 32 — build a concrete YokaiInstance from a static YokaiDefinition.

// Stats at a given level = baseStats + growthPerLevel * (level - 1).
export function computeStatsAtLevel(def: YokaiDefinition, level: number): YokaiStats {
  const out: YokaiStats = { ...def.baseStats };
  const growth = getYokaiGrowthProfile(def.growthProfileId);
  if (growth) {
    const levels = Math.max(0, level - 1);
    (Object.keys(growth.statGrowthPerLevel) as StatKey[]).forEach((key) => {
      out[key] += (growth.statGrowthPerLevel[key] ?? 0) * levels;
    });
  }
  return out;
}

const skillRequiredLevel = (id: string): number => getYokaiSkill(id)?.requiredLevel ?? 1;

// All skill ids an instance of `def` should know at `level` (own skills + unlock rules).
export function skillsForInstanceAtLevel(def: YokaiDefinition, level: number): string[] {
  return skillsKnownAtLevel(def, level, skillRequiredLevel);
}

// Phase 36 — pure exp/level engine. Adds `amount` to an instance's cumulative exp,
// derives the new level (never demotes), recomputes stats, learns newly-unlocked
// skills, and returns both the patch to apply and a level-up summary.
export function applyExpToInstance(
  inst: YokaiInstance,
  amount: number,
): { patch: Partial<YokaiInstance>; result: YokaiLevelUpResult } | null {
  const def = getYokaiDefinition(inst.yokaiId);
  const growth = def ? getYokaiGrowthProfile(def.growthProfileId) : undefined;
  if (!def || !growth) return null;

  const fromLevel = inst.level;
  const newExp = Math.max(0, inst.exp + amount);
  const toLevel = Math.max(fromLevel, levelForExp(growth, newExp));
  const leveledUp = toLevel > fromLevel;

  const fromStats = computeStatsAtLevel(def, fromLevel);
  const toStats = computeStatsAtLevel(def, toLevel);
  const statDelta: Partial<YokaiStats> = {};
  (Object.keys(toStats) as StatKey[]).forEach((k) => {
    const d = toStats[k] - fromStats[k];
    if (d !== 0) statDelta[k] = d;
  });

  const known = skillsForInstanceAtLevel(def, toLevel);
  const newlyLearnedSkillIds = known.filter((id) => !inst.learnedSkillIds.includes(id));
  const learnedSkillIds = newlyLearnedSkillIds.length > 0
    ? [...inst.learnedSkillIds, ...newlyLearnedSkillIds]
    : inst.learnedSkillIds;

  const patch: Partial<YokaiInstance> = {
    exp: newExp,
    level: toLevel,
    learnedSkillIds,
    // Level up fully heals to the new max HP; otherwise leave current HP as-is.
    currentHp: leveledUp ? toStats.hp : inst.currentHp,
  };

  const result: YokaiLevelUpResult = {
    instanceId: inst.instanceId,
    yokaiId: inst.yokaiId,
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

export function createYokaiInstance(
  definitionId: string,
  options: CreateInstanceOptions = {},
): YokaiInstance | null {
  const def = getYokaiDefinition(definitionId);
  if (!def) return null;

  const growth = getYokaiGrowthProfile(def.growthProfileId);
  const level = Math.max(1, Math.min(options.level ?? 1, growth?.maxLevel ?? 50));
  const stats = computeStatsAtLevel(def, level);
  // Skills met at this level (own skills + unlock rules) are learned on recruit.
  const learnedSkillIds = skillsForInstanceAtLevel(def, level);
  // exp is cumulative-from-level-1 so it stays consistent with levelForExp().
  const exp = growth ? expToReachLevel(growth, level) : 0;

  return {
    instanceId: newInstanceId(definitionId),
    yokaiId: definitionId,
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
