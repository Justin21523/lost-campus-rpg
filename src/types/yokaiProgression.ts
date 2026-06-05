import type { StatKey } from './yokai';

// Phase 31 — Yokai leveling / growth profiles (static).

export type ExpCurve = 'linear' | 'quadratic' | 'exponential';

export interface YokaiGrowthProfile {
  id: string;
  name: string;
  maxLevel: number;
  expCurve: ExpCurve;
  baseExpToLevel: number;                       // exp needed for level 1 -> 2
  statGrowthPerLevel: Partial<Record<StatKey, number>>; // stat added each level
  notes?: string;
}
