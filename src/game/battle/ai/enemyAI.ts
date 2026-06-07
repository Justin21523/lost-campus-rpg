import type { BattleParticipant, BattleAction } from '../../../types/battle';
import type { AIBehaviorProfile, EnemyAIBehavior } from '../../../types/battleAI';
import { getBattleSkill, BASIC_ATTACK_SKILL_ID } from '../../../data/battleSkills';
import { getSpecialMoveForYokai } from '../../../data/battleSpecialMoves';
import { profileForEnemy } from '../../../data/battleAI';

// Phase 74 — enemy AI. Picks an action by evaluating the enemy's behaviour
// profile (boss → its current phase profile; else role-based) in priority order.
// Pure; `rng` is injectable for tests.

let aiSeq = 0;
const SUPPORT_SKILL_ID = 'skill_attack_cheer';

const livingPlayers = (working: BattleParticipant[]) => working.filter((p) => p.side === 'player' && p.isAlive);
const livingAllies = (working: BattleParticipant[]) => working.filter((p) => p.side === 'enemy' && p.isAlive);

function pickHighestThreat(players: BattleParticipant[]): BattleParticipant | undefined {
  return players.slice().sort((a, b) => (b.threat ?? 0) - (a.threat ?? 0))[0];
}
function pickLowestHp(players: BattleParticipant[]): BattleParticipant | undefined {
  return players.slice().sort((a, b) => a.currentHp - b.currentHp)[0];
}
function pickRandom(players: BattleParticipant[], rng: () => number): BattleParticipant | undefined {
  return players[Math.floor(rng() * players.length)];
}
function pickTargetFor(behavior: EnemyAIBehavior, players: BattleParticipant[], rng: () => number): BattleParticipant | undefined {
  if (players.length === 0) return undefined;
  if (behavior === 'focusLowestHp') return pickLowestHp(players);
  if (behavior === 'randomAttack') return pickRandom(players, rng);
  return pickHighestThreat(players);
}
function pickTarget(profile: AIBehaviorProfile, players: BattleParticipant[], rng: () => number): BattleParticipant | undefined {
  const tb = profile.behaviors.find((b) => b === 'attackHighestThreat' || b === 'focusLowestHp' || b === 'randomAttack');
  return pickTargetFor(tb ?? 'attackHighestThreat', players, rng);
}

// First off-cooldown non-basic skill, preferring the profile's preferred ids.
function pickUsableSkill(enemy: BattleParticipant, profile: AIBehaviorProfile): string | undefined {
  const offCd = (sid: string) => (enemy.cooldowns[sid] ?? 0) === 0;
  const candidates = enemy.skillIds.filter((sid) => sid !== BASIC_ATTACK_SKILL_ID && offCd(sid));
  for (const pref of profile.preferredSkillIds ?? []) {
    if (candidates.includes(pref)) return pref;
  }
  return candidates.find((sid) => {
    const sk = getBattleSkill(sid);
    return !!sk && (sk.skillType === 'physicalAttack' || sk.skillType === 'spiritAttack' || sk.skillType === 'debuff' || sk.skillType === 'buff');
  });
}

export function chooseEnemyAction(enemy: BattleParticipant, working: BattleParticipant[], rng: () => number = Math.random): BattleAction {
  const id = `eai_${(aiSeq += 1)}`;
  const base = { id, actorBattleId: enemy.battleId };
  const players = livingPlayers(working);
  const allies = livingAllies(working);
  const profile = profileForEnemy(enemy);

  for (const behavior of profile.behaviors) {
    switch (behavior) {
      case 'chargeSpecial': {
        const move = getSpecialMoveForYokai(enemy.yokaiDefinitionId);
        if (enemy.specialGauge >= move.gaugeCost) return { ...base, actionType: 'specialMove', targetBattleIds: [] };
        break;
      }
      case 'defendWhenLowHp': {
        const thr = profile.defendHpThreshold ?? 0.25;
        if (enemy.currentHp / enemy.maxHp <= thr && rng() < 0.7) {
          return { ...base, actionType: 'defend', guardType: 'defend', targetBattleIds: [] };
        }
        break;
      }
      case 'supportAlly': {
        const thr = profile.supportHpThreshold ?? 0.5;
        const hurt = allies.some((a) => a.currentHp / a.maxHp <= thr);
        if (hurt && enemy.skillIds.includes(SUPPORT_SKILL_ID) && (enemy.cooldowns[SUPPORT_SKILL_ID] ?? 0) === 0) {
          return { ...base, actionType: 'skill', skillId: SUPPORT_SKILL_ID, targetBattleIds: [] };
        }
        break;
      }
      case 'useSkillWhenAvailable': {
        const skillId = pickUsableSkill(enemy, profile);
        if (skillId) {
          const sk = getBattleSkill(skillId);
          const needsTarget = sk?.targetType === 'singleEnemy';
          const t = needsTarget ? pickTarget(profile, players, rng) : undefined;
          if (!needsTarget || t) return { ...base, actionType: 'skill', skillId, targetBattleIds: t ? [t.battleId] : [] };
        }
        break;
      }
      case 'attackHighestThreat':
      case 'focusLowestHp':
      case 'randomAttack': {
        const t = pickTargetFor(behavior, players, rng);
        if (t) return { ...base, actionType: 'basicAttack', targetBattleIds: [t.battleId] };
        break;
      }
      case 'bossPhasePattern':
        // resolved via phase profile selection; no direct action here
        break;
    }
  }

  // Fallback — basic attack the highest-threat (or any) player.
  const t = pickHighestThreat(players) ?? players[0];
  return { ...base, actionType: 'basicAttack', targetBattleIds: t ? [t.battleId] : [] };
}
