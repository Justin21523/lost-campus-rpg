import type { YokaiExpReward, YokaiExpSource } from '../types/yokaiProgression';

// Phase 36 — base exp granted per source. Kept intentionally simple/unbalanced;
// the goal is a working loop, not tuned numbers.
export const EXP_REWARDS: Record<YokaiExpSource, YokaiExpReward> = {
  battle: { source: 'battle', baseAmount: 35, perLevelBonus: 3, note: 'Granted to the active party on encounter victory.' },
  quest: { source: 'quest', baseAmount: 40, note: 'Granted to the active party when a quest completes.' },
  dispatch: { source: 'dispatch', baseAmount: 30, perLevelBonus: 2, note: 'Granted to dispatched yokai on mission completion.' },
  friendship: { source: 'friendship', baseAmount: 15, note: 'Granted when feeding / bonding with a yokai.' },
  debug: { source: 'debug', baseAmount: 50, note: 'Developer-tool exp grant.' },
};

interface ComputeExpOptions {
  level?: number;        // recipient level (for perLevelBonus scaling)
  multiplier?: number;   // optional flat multiplier (e.g. boss bonus)
}

export function computeExpReward(source: YokaiExpSource, opts: ComputeExpOptions = {}): number {
  const reward = EXP_REWARDS[source];
  const level = Math.max(1, opts.level ?? 1);
  const base = reward.baseAmount + (reward.perLevelBonus ?? 0) * (level - 1);
  return Math.max(0, Math.round(base * (opts.multiplier ?? 1)));
}
