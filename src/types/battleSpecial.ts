import type { BattleTargetType } from './battle';

// Phase 71 — special-move (ultimate) data model.

export type SpecialEffectType =
  | 'massiveDamage'   // huge damage to one enemy
  | 'allEnemyDamage'  // damage to all enemies
  | 'healAll'         // heal all allies
  | 'shieldAll'       // defenseUp on all allies
  | 'buffAll'         // attackUp on all allies
  | 'debuffAll'       // defenseDown on all enemies
  | 'bossBreak'       // heavy damage + defenseDown on the enemy
  | 'revive';         // restore a fallen ally

export interface SpecialMoveDefinition {
  id: string;
  yokaiId: string;            // owning yokai definition id ('__default__' for the fallback)
  name: string;
  description: string;
  gaugeCost: number;          // special-gauge required (and spent)
  targetType: BattleTargetType;
  power: number;              // damage / heal / revive% magnitude
  effectType: SpecialEffectType;
  animationKey: string;       // stub key for a future animation pipeline
  cutInKey: string;           // stub key for the cut-in presentation
  dialogueLineIds: string[];  // ids into SPECIAL_DIALOGUE_LINES
  tags: string[];
}

// Configurable special-gauge economy (Phase 71).
export interface GaugeGainConfig {
  basicAttack: number;
  skillUse: number;
  takingDamage: number;
  defending: number;
  defeatingEnemy: number;
  friendshipBonus: number; // gauge per friendship level, seeded at battle start
}
