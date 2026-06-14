import type { StatKey, SpiritStats } from './spirit';

// Phase 31 — Spirit leveling / growth profiles (static).

export type ExpCurve = 'linear' | 'quadratic' | 'exponential';
// Phase 36 — alias matching the design spec naming.
export type SpiritLevelCurve = ExpCurve;

export interface SpiritGrowthProfile {
  id: string;
  name: string;
  maxLevel: number;
  expCurve: ExpCurve;
  baseExpToLevel: number;                       // exp needed for level 1 -> 2
  statGrowthPerLevel: Partial<Record<StatKey, number>>; // stat added each level
  notes?: string;
}

// ── Phase 36: leveling, exp rewards & skill unlock ───────────────────────────

export type SpiritExpSource = 'battle' | 'quest' | 'dispatch' | 'friendship' | 'debug';

export interface SpiritExpReward {
  source: SpiritExpSource;
  baseAmount: number;
  perLevelBonus?: number;   // extra exp per spirit level (scales rewards with level)
  note?: string;
}

// Extra skill-unlock rules that supplement each skill's own `requiredLevel`.
// A rule can target a single spirit or a whole growth archetype.
export interface SpiritSkillUnlockRule {
  id: string;
  skillId: string;
  level: number;
  appliesToSpiritId?: string;
  appliesToGrowthProfileId?: string;
  note?: string;
}

export interface SpiritLevelUpResult {
  instanceId: string;
  spiritId: string;
  fromLevel: number;
  toLevel: number;
  leveledUp: boolean;
  isMaxLevel: boolean;
  statDelta: Partial<SpiritStats>;
  newlyLearnedSkillIds: string[];
}
