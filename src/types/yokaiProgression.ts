import type { StatKey, YokaiStats } from './yokai';

// Phase 31 — Yokai leveling / growth profiles (static).

export type ExpCurve = 'linear' | 'quadratic' | 'exponential';
// Phase 36 — alias matching the design spec naming.
export type YokaiLevelCurve = ExpCurve;

export interface YokaiGrowthProfile {
  id: string;
  name: string;
  maxLevel: number;
  expCurve: ExpCurve;
  baseExpToLevel: number;                       // exp needed for level 1 -> 2
  statGrowthPerLevel: Partial<Record<StatKey, number>>; // stat added each level
  notes?: string;
}

// ── Phase 36: leveling, exp rewards & skill unlock ───────────────────────────

export type YokaiExpSource = 'battle' | 'quest' | 'dispatch' | 'friendship' | 'debug';

export interface YokaiExpReward {
  source: YokaiExpSource;
  baseAmount: number;
  perLevelBonus?: number;   // extra exp per yokai level (scales rewards with level)
  note?: string;
}

// Extra skill-unlock rules that supplement each skill's own `requiredLevel`.
// A rule can target a single yokai or a whole growth archetype.
export interface YokaiSkillUnlockRule {
  id: string;
  skillId: string;
  level: number;
  appliesToYokaiId?: string;
  appliesToGrowthProfileId?: string;
  note?: string;
}

export interface YokaiLevelUpResult {
  instanceId: string;
  yokaiId: string;
  fromLevel: number;
  toLevel: number;
  leveledUp: boolean;
  isMaxLevel: boolean;
  statDelta: Partial<YokaiStats>;
  newlyLearnedSkillIds: string[];
}
