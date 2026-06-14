import type { VerificationStatus } from './source';

// Phase 31 — Spirit skills & passive abilities (static definitions).

export type SpiritSkillType =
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

export type SpiritSkillTargetType =
  | 'singleEnemy'
  | 'allEnemies'
  | 'singleAlly'
  | 'allAllies'
  | 'self'
  | 'none';

export type SpiritSkillSourceType =
  | 'innate'
  | 'levelUp'
  | 'item'
  | 'friendship'
  | 'evolution'
  | 'event';

export interface SpiritSkillDefinition {
  id: string;
  name: string;
  description: string;
  skillType: SpiritSkillType;
  targetType: SpiritSkillTargetType;
  power: number;            // damage/heal/effect magnitude (0 for utility)
  cooldown: number;         // turns (battle) or ticks; 0 = none
  cost: number;             // spirit/SP cost
  tags: string[];
  requiredLevel: number;
  sourceType: SpiritSkillSourceType;
  verificationStatus: VerificationStatus;
  adaptationNotes: string;
}

export type SpiritPassiveAbilityType =
  | 'increasedDropRate'
  | 'betterRareSpiritChance'
  | 'shorterDispatchTime'
  | 'betterBossDamage'
  | 'unlockHiddenPath'
  | 'detectExplorationPoint'
  | 'improveFriendshipGain'
  | 'improveDailyQuestReward';

export interface SpiritPassiveAbility {
  id: string;
  name: string;
  description: string;
  abilityType: SpiritPassiveAbilityType;
  magnitude: number;        // e.g. 0.15 = +15%
  tags: string[];
}
