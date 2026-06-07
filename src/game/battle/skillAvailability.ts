import type { BattleParticipant, BattleSkill, BattleState, BattleTargetType } from '../../types/battle';

// Phase 69 — pure availability check for an action/skill, used to grey out and
// explain disabled buttons. No store imports → unit-testable.

export interface SkillAvailability {
  disabled: boolean;
  reason?: string;
}

// Human-readable label for a target type (shown on skill buttons).
export function targetTypeLabel(t: BattleTargetType): string {
  switch (t) {
    case 'singleEnemy': return 'One enemy';
    case 'allEnemies': return 'All enemies';
    case 'randomEnemy': return 'Random enemy';
    case 'singleAlly': return 'One ally';
    case 'allAllies': return 'All allies';
    case 'self': return 'Self';
    default: return t;
  }
}

function targetsEnemies(t: BattleTargetType): boolean {
  return t === 'singleEnemy' || t === 'allEnemies' || t === 'randomEnemy';
}
function targetsAllies(t: BattleTargetType): boolean {
  return t === 'singleAlly' || t === 'allAllies';
}

// Decide whether `participant` can use `skill` right now and, if not, why.
export function skillAvailability(
  participant: BattleParticipant,
  skill: BattleSkill,
  state: BattleState,
  livingEnemies: number,
  livingAllies: number,
): SkillAvailability {
  if (!participant.isAlive) return { disabled: true, reason: 'Defeated' };
  if (state !== 'playerTurn') return { disabled: true, reason: 'Not your turn' };

  const cd = participant.cooldowns[skill.id] ?? 0;
  if (cd > 0) return { disabled: true, reason: `Cooldown ${cd}` };

  if (participant.specialGauge < skill.cost) return { disabled: true, reason: 'Not enough gauge' };

  if (targetsEnemies(skill.targetType) && livingEnemies === 0) return { disabled: true, reason: 'No valid target' };
  if (targetsAllies(skill.targetType) && livingAllies === 0) return { disabled: true, reason: 'No valid target' };

  return { disabled: false };
}
