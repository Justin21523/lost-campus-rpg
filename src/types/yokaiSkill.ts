import type { VerificationStatus } from './source';

// Phase 31 — Yokai skills & passive abilities (static definitions).

export type YokaiSkillType =
  | 'attack'
  | 'heal'
  | 'buff'
  | 'debuff'
  | 'shield'
  | 'revive'
  | 'charge'
  | 'exploration'
  | 'quest'
  | 'boss'
  | 'passive';

export type YokaiSkillTargetType =
  | 'singleEnemy'
  | 'allEnemies'
  | 'singleAlly'
  | 'allAllies'
  | 'self'
  | 'none';

export type YokaiSkillSourceType =
  | 'innate'
  | 'levelUp'
  | 'item'
  | 'friendship'
  | 'evolution'
  | 'event';

export interface YokaiSkillDefinition {
  id: string;
  name: string;
  description: string;
  skillType: YokaiSkillType;
  targetType: YokaiSkillTargetType;
  power: number;            // damage/heal/effect magnitude (0 for utility)
  cooldown: number;         // turns (battle) or ticks; 0 = none
  cost: number;             // spirit/SP cost
  tags: string[];
  requiredLevel: number;
  sourceType: YokaiSkillSourceType;
  verificationStatus: VerificationStatus;
  adaptationNotes: string;
}

export type YokaiPassiveAbilityType =
  | 'increasedDropRate'
  | 'betterRareYokaiChance'
  | 'shorterDispatchTime'
  | 'betterBossDamage'
  | 'unlockHiddenPath'
  | 'detectExplorationPoint'
  | 'improveFriendshipGain'
  | 'improveDailyQuestReward';

export interface YokaiPassiveAbility {
  id: string;
  name: string;
  description: string;
  abilityType: YokaiPassiveAbilityType;
  magnitude: number;        // e.g. 0.15 = +15%
  tags: string[];
}
