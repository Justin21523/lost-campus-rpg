// Phase 74 — enemy AI & boss phase strategy.

// Ordered set of decision behaviours; the AI evaluates a profile's behaviours in
// priority order and takes the first that yields an action.
export type EnemyAIBehavior =
  | 'randomAttack'
  | 'focusLowestHp'
  | 'attackHighestThreat'
  | 'defendWhenLowHp'
  | 'useSkillWhenAvailable'
  | 'chargeSpecial'
  | 'supportAlly'
  | 'bossPhasePattern';

export interface AIBehaviorProfile {
  id: string;
  name: string;
  behaviors: EnemyAIBehavior[];
  defendHpThreshold?: number;   // defendWhenLowHp triggers at/below this hp ratio
  supportHpThreshold?: number;  // supportAlly triggers when an ally is at/below this
  preferredSkillIds?: string[]; // useSkillWhenAvailable tries these first
}

export interface BossPhaseDefinition {
  id: string;
  hpThreshold: number;          // enter when hp ratio <= this (phase 1 = 1.0)
  phaseName: string;
  unlockedSkillIds: string[];
  dialogueLineIds: string[];
  behaviorProfileId: string;
  statModifiers: { attackMult?: number; defenseMult?: number };
  specialRules?: string[];
}

export interface BossStrategy {
  enemyId: string;
  phases: BossPhaseDefinition[]; // ordered by descending hpThreshold (phase 1 first)
}

export interface ThreatWeights {
  damageDealt: number;
  healingDone: number;
  defending: number;
  roleBonus: number;
}
