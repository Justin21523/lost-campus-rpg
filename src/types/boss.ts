import type { YokaiRole } from './yokai';

// Phase 38 — Boss strategy, weaknesses & weakening.

export type BossWeaknessRevealSource = 'scout' | 'dispatch' | 'exploration';

export interface BossWeaknessDef {
  id: string;
  name: string;
  description: string;
  hintText: string;                 // shown while still undiscovered
  revealSource: BossWeaknessRevealSource;
  damageBonusPct: number;           // extra player damage once discovered (0..1)
}

export interface BossResistance {
  tag: string;
  reductionPct: number;             // 0..1 player damage reduction for this tag
  note?: string;
}

export interface BossPhaseDef {
  phase: 1 | 2 | 3;
  name: string;
  hpThresholdPercent: number;       // phase active at/below this HP fraction
  note: string;
}

export type BossWeakeningKind =
  | 'defenseDown'
  | 'attackDown'
  | 'hpDown'
  | 'playerDamageUp'
  | 'partySurvival'
  | 'blockSpecial';

export interface BossProfile {
  id: string;
  name: string;
  linkedEnemyId: string;            // SEED_ENEMIES / boss encounter enemy id this profile fights as
  dangerLevel: number;              // 1..5
  description: string;
  prerequisiteQuestId?: string;
  weaknesses: BossWeaknessDef[];
  resistances: BossResistance[];
  phases: BossPhaseDef[];
  recommendedRoles: YokaiRole[];
  maxPreparationSources: number;    // denominator for preparation progress
}

// Aggregated, battle-ready modifiers derived from a boss's preparation state.
export interface BossBattleModifiers {
  defenseReductionPct: number;
  attackReductionPct: number;
  hpReductionPct: number;
  playerDamageBonusPct: number;
  partySurvivalPct: number;
  specialBlocked: boolean;
}

export interface BossPreparationState {
  bossId: string;
  discoveredWeaknessIds: string[];
  weakening: BossBattleModifiers;
  appliedSourceIds: string[];       // prevents the same source stacking
}

export interface ActiveWeakeningEffect {
  kind: BossWeakeningKind;
  magnitude: number;
  label: string;
  sourceId: string;
}

export interface BossStrategyRecommendation {
  roles: YokaiRole[];
  tips: string[];
}

export interface BossStrategySaveData {
  preparations: Record<string, BossPreparationState>;
}

// Effect a yokai role contributes when sent to prepare against a boss.
export interface RoleWeakeningEffect {
  kind: BossWeakeningKind;
  magnitude: number;
  label: string;
}

// An exploration clue point that weakens a boss when investigated.
export interface BossClueExploration {
  bossId: string;
  kind: BossWeakeningKind;
  magnitude: number;
  weaknessId?: string;
  label: string;
}
