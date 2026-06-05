import type { YokaiInstance, YokaiRole } from '../../types/yokai';
import type { DispatchSuccessCalculation, DispatchTask, DispatchTaskType } from '../../types/dispatch';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { getYokaiPassive } from '../../data/yokaiPassives';
import type { YokaiPassiveAbilityType } from '../../types/yokaiSkill';

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// Passive abilities that help particular dispatch task types.
const PASSIVE_TASK_MATCH: Partial<Record<YokaiPassiveAbilityType, DispatchTaskType[]>> = {
  shorterDispatchTime: ['exploration', 'combat', 'collection', 'investigation', 'support', 'bossPrep'],
  detectExplorationPoint: ['exploration', 'investigation'],
  betterRareYokaiChance: ['exploration', 'collection'],
  betterBossDamage: ['combat', 'bossPrep'],
  improveDailyQuestReward: ['collection', 'support'],
  unlockHiddenPath: ['investigation', 'exploration'],
  improveFriendshipGain: ['support'],
  increasedDropRate: ['collection'],
};

function rolesOf(inst: YokaiInstance): YokaiRole[] {
  return getYokaiDefinition(inst.yokaiId)?.roles ?? [];
}

// Phase 37 — simple, transparent success formula (see plan). Returns chance + breakdown.
export function computeDispatchSuccess(
  task: DispatchTask,
  instances: YokaiInstance[],
): DispatchSuccessCalculation {
  const empty = { base: task.successBaseChance, level: 0, role: 0, friendship: 0, passive: 0, difficulty: -task.difficulty * 0.04 };
  if (instances.length === 0) {
    return { chance: clamp(empty.base + empty.difficulty, 0.05, 0.97), breakdown: empty };
  }

  const avgLevel = instances.reduce((s, i) => s + i.level, 0) / instances.length;
  const avgFriendship = instances.reduce((s, i) => s + i.friendshipLevel, 0) / instances.length;
  const allRoles = new Set<YokaiRole>(instances.flatMap(rolesOf));

  const level = clamp((avgLevel - task.requiredLevel) * 0.02, -0.2, 0.3);

  const hitsRecommended = task.recommendedRoles.some((r) => allRoles.has(r));
  const hitsRequired = task.requiredRoles.length > 0 && task.requiredRoles.some((r) => allRoles.has(r));
  const role = (hitsRecommended ? 0.15 : 0) + (hitsRequired ? 0.1 : 0);

  const friendship = clamp(avgFriendship * 0.01, 0, 0.15);

  let passiveHits = 0;
  instances.forEach((inst) => {
    const def = getYokaiDefinition(inst.yokaiId);
    def?.passiveAbilityIds.forEach((pid) => {
      const p = getYokaiPassive(pid);
      if (p && PASSIVE_TASK_MATCH[p.abilityType]?.includes(task.taskType)) passiveHits++;
    });
  });
  const passive = passiveHits * 0.05;

  const difficulty = -task.difficulty * 0.04;

  const breakdown = { base: task.successBaseChance, level, role, friendship, passive, difficulty };
  const chance = clamp(
    breakdown.base + level + role + friendship + passive + difficulty,
    0.05,
    0.97,
  );
  return { chance, breakdown };
}
