import type { BattleAction } from '../../types/battle';
import type { BattleAnimationEvent, BattleAnimationType, BattleAnimationTiming } from '../../types/battleAnimation';
import { getBattleSkill, BASIC_ATTACK_SKILL_ID } from '../../data/battleSkills';
import { getSpecialMoveForYokai } from '../../data/battleSpecialMoves';

// Phase 72 — build the animation event sequence for an action. Pure; keys come
// from the skill/special so a stub beat can later map to a real clip/effect.

let seq = 0;

function ev(
  type: BattleAnimationType,
  timing: BattleAnimationTiming,
  durationMs: number,
  actorBattleId: string | undefined,
  targetBattleIds: string[],
  animationKey?: string,
  effectKey?: string,
): BattleAnimationEvent {
  return { id: `anim_${(seq += 1)}`, type, timing, durationMs, actorBattleId, targetBattleIds, animationKey, effectKey };
}

// `actorYokaiDefinitionId` lets us resolve the caster's per-yokai special move.
export function buildActionEvents(action: BattleAction, actorYokaiDefinitionId?: string): BattleAnimationEvent[] {
  const actor = action.actorBattleId;
  const targets = action.targetBattleIds;

  switch (action.actionType) {
    case 'basicAttack': {
      const sk = getBattleSkill(BASIC_ATTACK_SKILL_ID);
      return [
        ev('moveToTarget', 'windup', 220, actor, targets, sk?.animationKey, sk?.effectKey),
        ev('playAttack', 'apply', 90, actor, targets, sk?.animationKey, sk?.effectKey),
        ev('returnToSlot', 'recover', 200, actor, targets),
        ev('wait', 'recover', 550, undefined, []),
      ];
    }
    case 'skill': {
      const sk = action.skillId ? getBattleSkill(action.skillId) : undefined;
      const damaging = !!sk && (sk.skillType === 'physicalAttack' || sk.skillType === 'spiritAttack');
      const beats: BattleAnimationEvent[] = [];
      if (damaging) beats.push(ev('moveToTarget', 'windup', 200, actor, targets, sk?.animationKey, sk?.effectKey));
      beats.push(ev('playSkill', 'apply', 120, actor, targets, sk?.animationKey, sk?.effectKey));
      if (damaging) beats.push(ev('returnToSlot', 'recover', 180, actor, targets));
      beats.push(ev('wait', 'recover', 500, undefined, []));
      return beats;
    }
    case 'specialMove': {
      const move = actorYokaiDefinitionId ? getSpecialMoveForYokai(actorYokaiDefinitionId) : undefined;
      return [
        ev('playCutIn', 'windup', 950, actor, targets, move?.animationKey, move?.cutInKey),
        ev('playSpecial', 'apply', 140, actor, targets, move?.animationKey, move?.cutInKey),
        ev('returnToSlot', 'recover', 180, actor, targets),
        ev('wait', 'recover', 550, undefined, []),
      ];
    }
    case 'defend':
      return [ev('playDefend', 'apply', 320, actor, targets)];
    case 'item':
      return [ev('playSkill', 'apply', 320, actor, targets), ev('wait', 'recover', 450, undefined, [])];
    default:
      // escape / wait / switchYokai — resolve immediately, no animation.
      return [];
  }
}
