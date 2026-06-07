import { create } from 'zustand';
import type { StoreApi } from 'zustand';
import type {
  BattleParticipant,
  BattleState,
  BattleSide,
  BattleConfig,
  BattleAction,
  BattleActionType,
  BattleResult,
  BattleLogEntry,
  BattleStartParams,
  GuardType,
} from '../types/battle';
import { DEFAULT_BATTLE_CONFIG } from '../types/battle';
import type { StatusKind, StatusEffect, BattleRewardSummary } from '../types/encounter';
import type { AllowedSuggestionType } from '../types/battleDirector';
import { DIRECTOR_EVENT_EFFECTS, DIRECTOR_EVENT_COOLDOWN_ROUNDS } from '../data/battleDirectorEffects';
import { computeDamage, applyGuardMitigation } from '../game/battle/battleFormula';
import {
  getBattleSkill,
  BASIC_ATTACK_SKILL_ID,
} from '../data/battleSkills';
import { getSpecialMoveForYokai, pickSpecialLine, SPECIAL_GAUGE_GAIN } from '../data/battleSpecialMoves';
import { effectiveElement, hasAdvantageEl, ADVANTAGE_MULTIPLIER } from '../data/elementAffinity';
import { applyVictoryOutcome, applyDefeatOutcome } from '../game/battle/battleOutcome';
import { useEditorEncounterStore, applyEditorEncounterRewards } from './editorEncounterStore';
import { buildParticipantFromInstance } from '../game/battle/buildParticipants';
import { chooseEnemyAction } from '../game/battle/ai/enemyAI';
import { getBossStrategy, resolveBossPhase, pickPhaseLines, THREAT_WEIGHTS } from '../data/battleAI';
import { getBattleItem } from '../data/battleItems';
import { useEncounterStore } from './encounterStore';
import { useInventoryStore } from './inventoryStore';
import { useYokaiRosterStore } from './yokaiRosterStore';
import { useFriendshipStore } from './friendshipStore';
import { useRecruitmentStore } from './recruitmentStore';
import { useProgressionStore } from './progressionStore';
import { getYokaiDefinition } from '../data/yokaiDefinitions';
import { availableFoodId, befriendChance } from '../game/battle/befriend';
import { useBattleAnimationStore } from './battleAnimationStore';
import { buildActionEvents } from '../game/battle/battleAnimation';
import { autoSave } from '../game/save/autoSave';

// Phase 67 — Battle Core state machine. Fully synchronous (no timers): the HUD
// reflects state immediately and the engine is trivially unit-testable. Pacing
// and animation are a later phase.

const MAX_LOG = 30;
const BUFF_TURNS = 3;
const BUFF_MAGNITUDE = 0.3;
let logSeq = 0;
let switchSeq = 0;
let cutInSeq = 0;
let fxSeq = 0;

// Visual style of an attack: melee (slash), ranged (bolt), special, or none.
export type BattleFxStyle = 'melee' | 'ranged' | 'special' | 'none';
function fxStyleFor(action: BattleAction): BattleFxStyle {
  if (action.actionType === 'basicAttack') return 'melee';
  if (action.actionType === 'specialMove') return 'special';
  if (action.actionType === 'skill' && action.skillId) {
    const sk = getBattleSkill(action.skillId);
    if (sk?.skillType === 'physicalAttack') return 'melee';
    if (sk?.skillType === 'spiritAttack') return 'ranged';
  }
  return 'none';
}

// Phase 71 — transient cut-in shown when a special move is used.
export interface SpecialCutIn {
  key: number;        // increments per cut-in so the UI restarts its timer/animation
  name: string;       // caster display name
  moveName: string;
  color: string;      // caster stub-portrait color
  line?: string;      // battle dialogue line
}

// ── Pure status / stat helpers ────────────────────────────────────────────────
function sumStatus(p: BattleParticipant, kind: StatusKind): number {
  return p.statusEffects.filter((s) => s.kind === kind).reduce((a, s) => a + s.magnitude, 0);
}
function effAttack(p: BattleParticipant): number {
  return p.stats.attack * (1 + sumStatus(p, 'attackUp'));
}
function effSpirit(p: BattleParticipant): number {
  return p.stats.spirit * (1 + sumStatus(p, 'attackUp'));
}
function effDefense(p: BattleParticipant): number {
  return Math.max(0, p.stats.defense * (1 - sumStatus(p, 'defenseDown')) * (1 + sumStatus(p, 'defenseUp')));
}
// Type advantage (相剋): ×1.5 when the attacker's element beats the target's.
// Phase 98 — prefer the precise yokai element, falling back to tribe derivation.
function elementAdvantage(actor: BattleParticipant, target: BattleParticipant): boolean {
  return hasAdvantageEl(effectiveElement(actor.element, actor.tribe), effectiveElement(target.element, target.tribe));
}
function affDmg(actor: BattleParticipant, target: BattleParticipant, raw: number): number {
  return elementAdvantage(actor, target) ? Math.round(raw * ADVANTAGE_MULTIPLIER) : raw;
}

function clone(p: BattleParticipant): BattleParticipant {
  return { ...p, stats: { ...p.stats }, cooldowns: { ...p.cooldowns }, statusEffects: p.statusEffects.map((s) => ({ ...s })) };
}
function cloneAll(list: BattleParticipant[]): BattleParticipant[] {
  return list.map(clone);
}

function living(list: BattleParticipant[], side: BattleSide): BattleParticipant[] {
  return list.filter((p) => p.side === side && p.isAlive);
}
function bySpeed(list: BattleParticipant[]): BattleParticipant[] {
  return [...list].sort((a, b) => b.stats.speed - a.stats.speed || a.slotId - b.slotId);
}

function makeLog(turnNumber: number, message: string, speakerId?: string): BattleLogEntry {
  logSeq += 1;
  return { id: `log_${logSeq}`, turnNumber, message, speakerId, timestamp: Date.now() };
}

function addStatusTo(p: BattleParticipant, kind: StatusKind, turns: number, magnitude: number): void {
  const next: StatusEffect = { kind, turns, magnitude };
  p.statusEffects = [...p.statusEffects, next];
}

function applyHit(target: BattleParticipant, rawDamage: number, turnNumber: number, entries: BattleLogEntry[]): void {
  let dmg = rawDamage;
  const guarded = target.isDefending;
  if (guarded) {
    dmg = applyGuardMitigation(dmg, target.guardType);
  }
  target.currentHp = Math.max(0, target.currentHp - dmg);
  target.specialGauge = Math.min(target.maxSpecialGauge, target.specialGauge + SPECIAL_GAUGE_GAIN.takingDamage);
  // A guard absorbs one hit.
  target.isDefending = false;
  target.guardType = null;
  if (target.currentHp <= 0 && target.isAlive) {
    target.isAlive = false;
  }
  entries.push(makeLog(turnNumber, `${target.displayName} takes ${dmg} damage${guarded ? ' (guarded!)' : ''}.`));
  if (!target.isAlive) {
    entries.push(makeLog(turnNumber, `${target.displayName} is defeated!`));
  }
}

// Resolve a single action over a working participant list (mutated in place).
function resolveActionInto(
  participants: BattleParticipant[],
  action: BattleAction,
  turnNumber: number,
  selectedTargetId: string | null,
): BattleLogEntry[] {
  const entries: BattleLogEntry[] = [];
  const actor = participants.find((p) => p.battleId === action.actorBattleId);
  if (!actor || !actor.isAlive) return entries;

  // Phase 100 — control statuses gate the actor's action.
  const incap = actor.statusEffects.find((s) => s.kind === 'freeze' || s.kind === 'sleep' || s.kind === 'stun');
  if (incap) {
    const word = incap.kind === 'freeze' ? 'frozen' : incap.kind === 'sleep' ? 'asleep' : 'stunned';
    entries.push(makeLog(turnNumber, `${actor.displayName} is ${word} and can't move!`, actor.battleId));
    return entries;
  }
  if (actor.statusEffects.some((s) => s.kind === 'silence') && (action.actionType === 'skill' || action.actionType === 'specialMove')) {
    entries.push(makeLog(turnNumber, `${actor.displayName} is silenced and can't focus its power!`, actor.battleId));
    return entries;
  }
  const confused = actor.statusEffects.some((s) => s.kind === 'confuse');

  const opponents = participants.filter((p) => p.side !== actor.side && p.isAlive);
  const allies = participants.filter((p) => p.side === actor.side && p.isAlive);

  const pickTarget = (): BattleParticipant | undefined => {
    // Confused: half the time the attack lands on a random living combatant (incl. allies).
    if (confused && Math.random() < 0.5) {
      const all = participants.filter((p) => p.isAlive && p.battleId !== actor.battleId);
      if (all.length > 0) {
        const victim = all[Math.floor(Math.random() * all.length)];
        if (victim.side === actor.side) entries.push(makeLog(turnNumber, `${actor.displayName} is confused and strikes an ally!`, actor.battleId));
        return victim;
      }
    }
    if (action.targetBattleIds.length > 0) {
      const explicit = participants.find((p) => p.battleId === action.targetBattleIds[0] && p.isAlive);
      if (explicit) return explicit;
    }
    const sel = opponents.find((p) => p.battleId === selectedTargetId);
    return sel ?? opponents[0];
  };

  const grantGauge = (gain: number) => {
    actor.specialGauge = Math.min(actor.maxSpecialGauge, actor.specialGauge + gain);
  };

  const resolveDamageSkill = (skillId: string, spirit: boolean, allTargets: boolean, power: number, gaugeGain: number) => {
    const targets = allTargets ? opponents : [pickTarget()].filter((t): t is BattleParticipant => !!t);
    if (targets.length === 0) return;
    const atk = spirit ? effSpirit(actor) : effAttack(actor);
    const open = makeLog(turnNumber, `${actor.displayName} uses ${getBattleSkill(skillId)?.name ?? 'attack'}!`, actor.battleId);
    entries.push(open);
    const aliveBefore = targets.filter((t) => t.isAlive).length;
    let superEff = false;
    targets.forEach((t) => {
      if (elementAdvantage(actor, t)) superEff = true;
      applyHit(t, affDmg(actor, t, computeDamage(atk, power, effDefense(t))), turnNumber, entries);
    });
    if (superEff) entries.push(makeLog(turnNumber, 'Super effective! (type advantage)'));
    // Phase 100 — the skill may inflict a status on surviving targets.
    const inflicts = getBattleSkill(skillId)?.inflicts;
    if (inflicts) {
      targets.forEach((t) => {
        if (t.isAlive && Math.random() < inflicts.chance) {
          addStatusTo(t, inflicts.kind, inflicts.turns, inflicts.magnitude ?? 1);
          entries.push(makeLog(turnNumber, `${t.displayName} is afflicted with ${inflicts.kind}!`));
        }
      });
    }
    const kills = aliveBefore - targets.filter((t) => t.isAlive).length;
    grantGauge(gaugeGain + (actor.side === 'player' ? kills * SPECIAL_GAUGE_GAIN.defeatingEnemy : 0));
  };

  switch (action.actionType) {
    case 'basicAttack': {
      const skill = getBattleSkill(BASIC_ATTACK_SKILL_ID);
      resolveDamageSkill(BASIC_ATTACK_SKILL_ID, false, false, skill?.power ?? 6, skill?.specialGaugeGain ?? 10);
      break;
    }
    case 'specialMove': {
      // Phase 71 — resolve the caster's per-yokai ultimate by effect type.
      const move = getSpecialMoveForYokai(actor.yokaiDefinitionId);
      if (actor.specialGauge < move.gaugeCost) break;
      actor.specialGauge -= move.gaugeCost;
      entries.push(makeLog(turnNumber, `${actor.displayName} unleashes ${move.name}!`, actor.battleId));
      const line = pickSpecialLine(move);
      if (line) entries.push(makeLog(turnNumber, `${actor.displayName}: “${line}”`, actor.battleId));
      const power = move.power;
      switch (move.effectType) {
        case 'massiveDamage': {
          const t = pickTarget();
          if (t) applyHit(t, affDmg(actor, t, computeDamage(effSpirit(actor) * 1.3 + power, 0, effDefense(t))), turnNumber, entries);
          break;
        }
        case 'allEnemyDamage': {
          opponents.forEach((t) => applyHit(t, affDmg(actor, t, computeDamage(effSpirit(actor) + power, 0, effDefense(t))), turnNumber, entries));
          break;
        }
        case 'bossBreak': {
          const t = pickTarget();
          if (t) {
            applyHit(t, affDmg(actor, t, computeDamage(effSpirit(actor) * 1.2 + power, 0, effDefense(t))), turnNumber, entries);
            if (t.isAlive) {
              addStatusTo(t, 'defenseDown', BUFF_TURNS, 0.5);
              entries.push(makeLog(turnNumber, `${t.displayName}'s armor is shattered!`));
            }
          }
          break;
        }
        case 'healAll': {
          allies.forEach((t) => { t.currentHp = Math.min(t.maxHp, t.currentHp + power); });
          entries.push(makeLog(turnNumber, `The party recovers ${power} HP.`));
          break;
        }
        case 'shieldAll': {
          allies.forEach((t) => addStatusTo(t, 'defenseUp', 3, 0.5));
          entries.push(makeLog(turnNumber, `The party's defense rises!`));
          break;
        }
        case 'buffAll': {
          allies.forEach((t) => addStatusTo(t, 'attackUp', 3, 0.4));
          entries.push(makeLog(turnNumber, `The party's attack rises!`));
          break;
        }
        case 'debuffAll': {
          opponents.forEach((t) => addStatusTo(t, 'defenseDown', 3, 0.4));
          entries.push(makeLog(turnNumber, `All enemies' defense drops!`));
          break;
        }
        case 'revive': {
          const fallen = participants.find((p) => p.side === actor.side && !p.isAlive);
          if (fallen) {
            fallen.isAlive = true;
            fallen.currentHp = Math.max(1, Math.round(fallen.maxHp * (power / 100)));
            entries.push(makeLog(turnNumber, `${fallen.displayName} is revived!`));
          } else {
            entries.push(makeLog(turnNumber, '…but there was no one to revive.'));
          }
          break;
        }
      }
      break;
    }
    case 'skill': {
      const skill = action.skillId ? getBattleSkill(action.skillId) : undefined;
      if (!skill) break;
      const opener = makeLog(turnNumber, `${actor.displayName} uses ${skill.name}!`, actor.battleId);
      entries.push(opener);
      if (skill.skillType === 'physicalAttack' || skill.skillType === 'spiritAttack') {
        const atk = skill.skillType === 'spiritAttack' ? effSpirit(actor) : effAttack(actor);
        const targets = skill.targetType === 'allEnemies' ? opponents : [pickTarget()].filter((t): t is BattleParticipant => !!t);
        let superEff = false;
        targets.forEach((t) => {
          if (elementAdvantage(actor, t)) superEff = true;
          applyHit(t, affDmg(actor, t, computeDamage(atk, skill.power, effDefense(t))), turnNumber, entries);
        });
        if (superEff) entries.push(makeLog(turnNumber, 'Super effective! (type advantage)'));
        grantGauge(skill.specialGaugeGain);
      } else if (skill.skillType === 'heal') {
        const targets =
          skill.targetType === 'allAllies'
            ? allies
            : [allies.slice().sort((a, b) => a.currentHp / a.maxHp - b.currentHp / b.maxHp)[0]].filter(Boolean);
        targets.forEach((t) => {
          t.currentHp = Math.min(t.maxHp, t.currentHp + skill.power);
          entries.push(makeLog(turnNumber, `${t.displayName} recovers ${skill.power} HP.`));
        });
        grantGauge(skill.specialGaugeGain);
      } else if (skill.skillType === 'buff') {
        allies.forEach((t) => addStatusTo(t, 'attackUp', BUFF_TURNS, BUFF_MAGNITUDE));
        entries.push(makeLog(turnNumber, `Allies' attack rises!`));
        grantGauge(skill.specialGaugeGain);
      } else if (skill.skillType === 'debuff' || skill.skillType === 'guardBreak') {
        const t = pickTarget();
        if (t) {
          addStatusTo(t, 'defenseDown', BUFF_TURNS, BUFF_MAGNITUDE);
          entries.push(makeLog(turnNumber, `${t.displayName}'s defense drops!`));
        }
        grantGauge(skill.specialGaugeGain);
      } else if (skill.tags.includes('protect')) {
        // Phase 70 — Protect Ally: redirect the next enemy hit to the actor.
        const ally = participants.find((p) => p.battleId === action.targetBattleIds[0] && p.side === actor.side && p.isAlive) ?? actor;
        ally.protectedByBattleId = actor.battleId;
        entries.push(makeLog(turnNumber, `${actor.displayName} moves to protect ${ally.displayName}!`, actor.battleId));
        grantGauge(skill.specialGaugeGain);
      } else if (skill.tags.includes('counter')) {
        // Phase 70 — Counter Stance: brace and strike back when hit.
        actor.counterStance = true;
        actor.isDefending = true;
        actor.guardType = 'counter';
        entries.push(makeLog(turnNumber, `${actor.displayName} takes a counter stance!`, actor.battleId));
        grantGauge(skill.specialGaugeGain);
      } else {
        grantGauge(skill.specialGaugeGain);
      }
      // Phase 69: start the skill's cooldown (+1 absorbs this round's decrement).
      if (skill.cooldown > 0) actor.cooldowns[skill.id] = skill.cooldown + 1;
      break;
    }
    case 'defend': {
      actor.isDefending = true;
      actor.guardType = action.guardType ?? 'defend';
      actor.specialGauge = Math.min(
        actor.maxSpecialGauge,
        actor.specialGauge + (actor.guardType === 'focusGuard' ? 0 : SPECIAL_GAUGE_GAIN.defending),
      );
      entries.push(
        makeLog(turnNumber, `${actor.displayName} ${actor.guardType === 'focusGuard' ? 'braces deeply' : 'guards'}.`, actor.battleId),
      );
      break;
    }
    case 'item': {
      // Phase 70 — apply a battle item to an ally (heal / gauge / guard).
      const effect = action.itemId ? getBattleItem(action.itemId) : undefined;
      const target = participants.find((p) => p.battleId === action.targetBattleIds[0] && p.side === actor.side && p.isAlive) ?? actor;
      if (!effect) {
        entries.push(makeLog(turnNumber, `${actor.displayName} fumbles with an item.`, actor.battleId));
        break;
      }
      if (effect.kind === 'heal') {
        target.currentHp = Math.min(target.maxHp, target.currentHp + effect.magnitude);
        entries.push(makeLog(turnNumber, `${actor.displayName} uses an item — ${target.displayName} recovers ${effect.magnitude} HP.`, actor.battleId));
      } else if (effect.kind === 'gauge') {
        target.specialGauge = Math.min(target.maxSpecialGauge, target.specialGauge + effect.magnitude);
        entries.push(makeLog(turnNumber, `${actor.displayName} uses an item — ${target.displayName} gains ${effect.magnitude} SP.`, actor.battleId));
      } else {
        addStatusTo(target, 'defenseUp', 2, effect.magnitude);
        entries.push(makeLog(turnNumber, `${actor.displayName} uses an item — ${target.displayName}'s defense rises!`, actor.battleId));
      }
      break;
    }
    case 'wait':
    case 'switchYokai':
    default: {
      entries.push(makeLog(turnNumber, `${actor.displayName} waits.`, actor.battleId));
      break;
    }
  }

  return entries;
}

function tickRoundStatuses(participants: BattleParticipant[]): void {
  participants.forEach((p) => {
    p.statusEffects = p.statusEffects
      .map((s) => ({ ...s, turns: s.turns - 1 }))
      .filter((s) => s.turns > 0);
    // Phase 69: count skill cooldowns down, dropping any that reach 0.
    const cooldowns: Record<string, number> = {};
    for (const [id, turns] of Object.entries(p.cooldowns)) {
      if (turns - 1 > 0) cooldowns[id] = turns - 1;
    }
    p.cooldowns = cooldowns;
    // Guards / stances only last until the participant's own next turn.
    p.isDefending = false;
    p.guardType = null;
    p.counterStance = false;
    p.protectedByBattleId = null;
  });
}

// Apply a FREE squad edit (withdraw / deploy / swap) during the player's turn:
// commit the new participants/bench and reconcile the turn queue WITHOUT ending
// the turn, so the player can rearrange the field as much as they like.
function applySquadEdit(
  s: BattleStoreState,
  set: StoreApi<BattleStoreState>['setState'],
  participants: BattleParticipant[],
  bench: BattleParticipant[],
  logMsg: string,
): void {
  const livingPlayers = participants.filter((p) => p.side === 'player' && p.isAlive);
  const existing = s.playerQueue.filter((id) => livingPlayers.some((p) => p.battleId === id));
  const added = livingPlayers.filter((p) => !existing.includes(p.battleId)).map((p) => p.battleId);
  let queue = [...existing, ...added];
  const active = s.activePlayerId && queue.includes(s.activePlayerId) ? s.activePlayerId : queue[0] ?? null;
  if (active && queue[0] !== active) queue = [active, ...queue.filter((id) => id !== active)];
  const log = [...s.log, makeLog(s.turnNumber, logMsg)].slice(-MAX_LOG);
  set({ participants, bench, log, playerQueue: queue, activePlayerId: active });
}

// Phase 74 — boss phase transitions: when a boss drops past a threshold, advance
// its phase (unlock skills, buff stats via long statuses, speak a line). Mutates
// `participants` in place and returns the log lines to append. Idempotent.
function applyBossPhaseTransitions(participants: BattleParticipant[], turnNumber: number): BattleLogEntry[] {
  const out: BattleLogEntry[] = [];
  for (const e of participants) {
    if (!e.isBoss || !e.isAlive || e.maxHp <= 0) continue;
    const strategy = getBossStrategy(e.yokaiDefinitionId);
    const phaseNum = resolveBossPhase(strategy, e.currentHp / e.maxHp);
    if (phaseNum > (e.bossPhase ?? 1)) {
      const def = strategy.phases[phaseNum - 1];
      e.bossPhase = phaseNum;
      def.unlockedSkillIds.forEach((sid) => { if (!e.skillIds.includes(sid)) e.skillIds = [...e.skillIds, sid]; });
      if ((def.statModifiers.attackMult ?? 1) > 1) addStatusTo(e, 'attackUp', 99, def.statModifiers.attackMult! - 1);
      if ((def.statModifiers.defenseMult ?? 1) > 1) addStatusTo(e, 'defenseUp', 99, def.statModifiers.defenseMult! - 1);
      out.push(makeLog(turnNumber, `${e.displayName} enters ${def.phaseName}!`));
      pickPhaseLines(def.dialogueLineIds).forEach((line) => out.push(makeLog(turnNumber, `${e.displayName}: “${line}”`, e.battleId)));
    }
  }
  return out;
}

// Phase 70 — shared post-action flow (victory check → player-phase advance →
// enemy phase → new round). Used by submitPlayerAction and switchYokai so a turn
// is consumed identically however it was spent. `actedBattleId` is the fighter
// whose turn just ended (removed from the player queue).
function commitTurn(
  get: () => BattleStoreState,
  set: StoreApi<BattleStoreState>['setState'],
  actedBattleId: string,
  participants: BattleParticipant[],
  log: BattleLogEntry[],
): void {
  const s = get();

  // Phase 74 — boss phase transitions from the damage just applied.
  const phaseLog = applyBossPhaseTransitions(participants, s.turnNumber);
  if (phaseLog.length > 0) log = [...log, ...phaseLog].slice(-MAX_LOG);

  // Battle may be decided already.
  if (living(participants, 'enemy').length === 0) {
    set({ participants, log });
    get().endBattle('player');
    return;
  }

  // Phase 100 — non-defeat-all win conditions.
  const wc = s.config.winCondition;
  if (wc?.type === 'surviveTurns' && s.turnNumber >= wc.turns) {
    set({ participants, log: [...log, makeLog(s.turnNumber, `You outlasted ${wc.turns} rounds — victory!`)].slice(-MAX_LOG) });
    get().endBattle('player');
    return;
  }
  if (wc?.type === 'protectLead') {
    const lead = participants.filter((p) => p.side === 'player').sort((a, b) => a.slotId - b.slotId)[0];
    if (lead && !lead.isAlive) {
      set({ participants, log: [...log, makeLog(s.turnNumber, `${lead.displayName} fell — the escort failed!`)].slice(-MAX_LOG) });
      get().endBattle('enemy');
      return;
    }
  }

  // Advance within the player phase, or hand over to the enemy phase.
  const queue = s.playerQueue.filter((id) => id !== actedBattleId && participants.find((p) => p.battleId === id)?.isAlive);
  const validTarget = participants.find((p) => p.battleId === s.selectedTargetId && p.isAlive)
    ? s.selectedTargetId
    : living(participants, 'enemy')[0]?.battleId ?? null;
  if (queue.length > 0) {
    set({ participants, log, playerQueue: queue, activePlayerId: queue[0], selectedTargetId: validTarget });
    return;
  }

  // Enemy phase — every living enemy acts once (synchronously).
  set({ participants, log, state: 'enemyTurn', playerQueue: [], activePlayerId: null, selectedTargetId: validTarget });
  const working = cloneAll(participants);
  let workingLog = log;
  for (const enemy of bySpeed(living(working, 'enemy'))) {
    if (!enemy.isAlive) continue;
    if (living(working, 'player').length === 0) break;
    const action = chooseEnemyAction(enemy, working);

    // Protect Ally: redirect a single-target hit to a living guardian.
    let victimId: string | null = action.targetBattleIds[0] ?? null;
    if (victimId) {
      const victim = working.find((p) => p.battleId === victimId);
      if (victim?.protectedByBattleId) {
        const guardian = working.find((p) => p.battleId === victim.protectedByBattleId && p.isAlive);
        victim.protectedByBattleId = null;
        if (guardian && guardian.battleId !== victim.battleId) {
          workingLog = [...workingLog, makeLog(s.turnNumber, `${guardian.displayName} shields ${victim.displayName}!`)].slice(-MAX_LOG);
          action.targetBattleIds = [guardian.battleId];
          victimId = guardian.battleId;
        }
      }
    }

    // Enemy ultimate — play the cut-in.
    if (action.actionType === 'specialMove') {
      const move = getSpecialMoveForYokai(enemy.yokaiDefinitionId);
      set({ specialCutIn: { key: (cutInSeq += 1), name: enemy.displayName, moveName: move.name, color: enemy.color, line: pickSpecialLine(move) } });
    }

    set({ lastFx: { key: (fxSeq += 1), actorBattleId: enemy.battleId, kind: action.actionType, targetBattleIds: victimId ? [victimId] : [], style: fxStyleFor(action) } });
    const enemyEntries = resolveActionInto(working, action, s.turnNumber, victimId);
    workingLog = [...workingLog, ...enemyEntries].slice(-MAX_LOG);

    // Counter Stance: the (final) victim strikes back if it braced and survived.
    if (victimId) {
      const v = working.find((p) => p.battleId === victimId);
      if (v && v.counterStance && v.isAlive && enemy.isAlive) {
        const counterEntries: BattleLogEntry[] = [makeLog(s.turnNumber, `${v.displayName} counterattacks!`, v.battleId)];
        applyHit(enemy, computeDamage(effAttack(v) * 0.6, 0, effDefense(enemy)), s.turnNumber, counterEntries);
        v.counterStance = false;
        workingLog = [...workingLog, ...counterEntries].slice(-MAX_LOG);
      }
    }
  }

  // Did the enemy phase decide the battle?
  if (living(working, 'player').length === 0) {
    set({ participants: working, log: workingLog });
    get().endBattle('enemy');
    return;
  }
  if (living(working, 'enemy').length === 0) {
    set({ participants: working, log: workingLog });
    get().endBattle('player');
    return;
  }

  // New round.
  const nextTurn = s.turnNumber + 1;
  tickRoundStatuses(working);
  const nextQueue = bySpeed(living(working, 'player')).map((p) => p.battleId);
  set({
    participants: working,
    log: workingLog,
    state: 'playerTurn',
    turnNumber: nextTurn,
    playerQueue: nextQueue,
    activePlayerId: nextQueue[0] ?? null,
    selectedTargetId: living(working, 'enemy')[0]?.battleId ?? null,
  });
}

// Phase 72 — the actual gameplay resolution, run at the animation 'apply' beat
// (or immediately when the queue is disabled). Reads fresh state (nothing else
// resolves during the wind-up since input is locked).
// Phase 99 — in-battle befriend: offer a snack to a single enemy. On success it joins the
// team on the spot (leaves battle, not counted as defeated); otherwise a small friendship
// gain. Consumes one snack either way.
function resolveBefriend(
  participants: BattleParticipant[],
  action: BattleAction,
  turnNumber: number,
  selectedTargetId: string | null,
): BattleLogEntry[] {
  const entries: BattleLogEntry[] = [];
  const actor = participants.find((p) => p.battleId === action.actorBattleId);
  if (!actor) return entries;
  const opponents = participants.filter((p) => p.side !== actor.side && p.isAlive);
  const target =
    participants.find((p) => p.battleId === (action.targetBattleIds[0] ?? selectedTargetId) && p.isAlive && p.side !== actor.side)
    ?? opponents[0];
  if (!target) return entries;

  const foodId = availableFoodId();
  if (!foodId) { entries.push(makeLog(turnNumber, `${actor.displayName} has no snack to offer.`, actor.battleId)); return entries; }
  useInventoryStore.getState().removeItem(foodId, 1);

  const defId = target.yokaiDefinitionId;
  const canRecruit = !!getYokaiDefinition(defId) && !useYokaiRosterStore.getState().hasYokai(defId);
  if (!canRecruit) {
    useFriendshipStore.getState().addFriendship(defId, 5);
    entries.push(makeLog(turnNumber, `${target.displayName} enjoys the snack, but won't join.`, actor.battleId));
    return entries;
  }

  if (Math.random() < befriendChance(target)) {
    target.isAlive = false;
    target.befriended = true;
    const level = Math.max(1, useProgressionStore.getState().level);
    useYokaiRosterStore.getState().recruitFromDefinition(defId, 'befriend', level);
    useFriendshipStore.getState().markRecruited(defId);
    useRecruitmentStore.getState().setLastResult({ yokaiId: defId, result: 'success', message: `${target.displayName} joined your team!` });
    entries.push(makeLog(turnNumber, `🍙 ${target.displayName} happily joined your team!`, actor.battleId));
  } else {
    useFriendshipStore.getState().addFriendship(defId, 5);
    entries.push(makeLog(turnNumber, `${target.displayName} took the snack but isn't ready to join…`, actor.battleId));
  }
  return entries;
}

function applyPlayerAction(
  get: () => BattleStoreState,
  set: StoreApi<BattleStoreState>['setState'],
  action: BattleAction,
): void {
  const s = get();
  const sumHp = (list: BattleParticipant[], side: BattleSide) => list.filter((p) => p.side === side).reduce((a, p) => a + p.currentHp, 0);
  const enemyHpBefore = sumHp(s.participants, 'enemy');
  const playerHpBefore = sumHp(s.participants, 'player');

  const participants = cloneAll(s.participants);
  const entries = action.actionType === 'befriend'
    ? resolveBefriend(participants, action, s.turnNumber, s.selectedTargetId)
    : resolveActionInto(participants, action, s.turnNumber, s.selectedTargetId);
  const log = [...s.log, ...entries].slice(-MAX_LOG);
  if (action.actionType === 'item' && action.itemId) useInventoryStore.getState().removeItem(action.itemId, 1);

  // Phase 74 — accrue threat for the acting player (damage / healing / defending).
  const actor = participants.find((p) => p.battleId === action.actorBattleId);
  if (actor && actor.side === 'player') {
    const dmg = Math.max(0, enemyHpBefore - sumHp(participants, 'enemy'));
    const heal = Math.max(0, sumHp(participants, 'player') - playerHpBefore);
    actor.threat = (actor.threat ?? 0)
      + dmg * THREAT_WEIGHTS.damageDealt
      + heal * THREAT_WEIGHTS.healingDone
      + (action.actionType === 'defend' ? THREAT_WEIGHTS.defending : 0);
  }
  set({ lastFx: { key: (fxSeq += 1), actorBattleId: action.actorBattleId, kind: action.actionType, targetBattleIds: action.targetBattleIds, style: fxStyleFor(action) } });
  commitTurn(get, set, action.actorBattleId, participants, log);
}

interface BattleStoreState {
  state: BattleState;
  config: BattleConfig;
  participants: BattleParticipant[];
  primaryEnemyId: string | null;
  turnNumber: number;
  playerQueue: string[];        // living player battleIds still to act this round
  activePlayerId: string | null;
  selectedTargetId: string | null;
  log: BattleLogEntry[];
  result: BattleResult | null;
  rewardSummary: BattleRewardSummary | null;
  // Phase 68/70: targeting — when a single-target action awaits a target choice.
  pendingActionType: BattleActionType | null;
  pendingSkillId: string | null;
  pendingItemId: string | null;
  legalTargetIds: string[];
  // Phase 70: switched-out yokai (HP/SP/status preserved for swap-back).
  bench: BattleParticipant[];
  // Phase 71: active special-move cut-in (cosmetic overlay), or null.
  specialCutIn: SpecialCutIn | null;
  // VFX: the most recent resolved action (drives actor lunge / cast flash / projectiles).
  lastFx: { key: number; actorBattleId: string; kind: string; targetBattleIds: string[]; style: BattleFxStyle } | null;
  lastDirectorEventRound: number; // Phase 76 — cooldown bookkeeping for applyDirectorEvent

  startBattle: (params: BattleStartParams) => void;
  endBattle: (winner: BattleSide | 'none') => void;
  submitPlayerAction: (action: BattleAction) => void;
  resolveAction: (action: BattleAction) => void;
  advanceTurn: () => void;
  switchYokai: (reserveInstanceId: string) => void;
  withdrawParticipant: (battleId: string) => void;
  deployReserve: (reserveInstanceId: string) => void;
  clearSpecialCutIn: () => void;
  moveParticipant: (battleId: string, dir: -1 | 1) => void;
  selectActor: (battleId: string) => void;
  selectTarget: (battleId: string) => void;
  beginTargeting: (actionType: BattleActionType, skillId?: string, itemId?: string) => void;
  cancelTargeting: () => void;
  confirmTarget: (battleId: string) => void;
  addBattleLog: (message: string, opts?: { speakerId?: string; generatedBy?: 'llm'; modelName?: string; needsReview?: boolean }) => void;
  applyDamage: (targetBattleId: string, amount: number) => void;
  applyHealing: (targetBattleId: string, amount: number) => void;
  applyGuard: (actorBattleId: string, guardType: GuardType) => void;
  gainSpecialGauge: (actorBattleId: string, amount: number) => void;
  /** Phase 76 — apply a validated director event's SYSTEM-defined effect.
   *  Magnitudes come from DIRECTOR_EVENT_EFFECTS (never the LLM); cooldown-gated.
   *  Returns whether an effect was actually applied. */
  applyDirectorEvent: (eventType: AllowedSuggestionType) => boolean;
  resetBattle: () => void;
}

const IDLE = {
  state: 'idle' as BattleState,
  config: DEFAULT_BATTLE_CONFIG,
  participants: [] as BattleParticipant[],
  primaryEnemyId: null as string | null,
  turnNumber: 0,
  playerQueue: [] as string[],
  activePlayerId: null as string | null,
  selectedTargetId: null as string | null,
  log: [] as BattleLogEntry[],
  result: null as BattleResult | null,
  rewardSummary: null as BattleRewardSummary | null,
  pendingActionType: null as BattleActionType | null,
  pendingSkillId: null as string | null,
  pendingItemId: null as string | null,
  legalTargetIds: [] as string[],
  bench: [] as BattleParticipant[],
  specialCutIn: null as SpecialCutIn | null,
  lastFx: null as { key: number; actorBattleId: string; kind: string; targetBattleIds: string[]; style: BattleFxStyle } | null,
  lastDirectorEventRound: -100 as number, // Phase 76 — cooldown bookkeeping for applyDirectorEvent
};

export const useBattleStore = create<BattleStoreState>((set, get) => ({
  ...IDLE,

  startBattle: (params) => {
    const players = cloneAll(params.playerParticipants).map((p) => ({ ...p, side: 'player' as BattleSide }));
    const enemies = cloneAll(params.enemyParticipants).map((p) => ({ ...p, side: 'enemy' as BattleSide }));
    const participants = [...players, ...enemies];
    const enemyDefIds = enemies.map((e) => e.yokaiDefinitionId);
    const primaryEnemyId = new Set(enemyDefIds).size === 1 ? enemyDefIds[0] : enemyDefIds[0] ?? null;
    const queue = bySpeed(players.filter((p) => p.isAlive)).map((p) => p.battleId);
    const intro = makeLog(1, `Battle start! ${enemies.map((e) => e.displayName).join(', ')} appears!`);
    set({
      ...IDLE,
      state: 'playerTurn',
      config: { ...DEFAULT_BATTLE_CONFIG, ...params.config },
      participants,
      primaryEnemyId,
      turnNumber: 1,
      playerQueue: queue,
      activePlayerId: queue[0] ?? null,
      selectedTargetId: enemies.find((e) => e.isAlive)?.battleId ?? null,
      log: [intro],
    });
  },

  selectTarget: (battleId) => {
    const t = get().participants.find((p) => p.battleId === battleId && p.side === 'enemy' && p.isAlive);
    if (t) set({ selectedTargetId: battleId });
  },

  selectActor: (battleId) => {
    const s = get();
    if (s.state !== 'playerTurn') return;
    if (!s.playerQueue.includes(battleId)) return;
    const queue = [battleId, ...s.playerQueue.filter((id) => id !== battleId)];
    set({ playerQueue: queue, activePlayerId: battleId, pendingActionType: null, pendingSkillId: null, pendingItemId: null, legalTargetIds: [] });
  },

  beginTargeting: (actionType, skillId, itemId) => {
    const s = get();
    if (s.state !== 'playerTurn') return;
    // Determine which side the action targets. Items always target an ally.
    let wantsAlly: boolean;
    if (actionType === 'item') {
      wantsAlly = true;
    } else {
      const targetType = actionType === 'basicAttack'
        ? 'singleEnemy'
        : skillId
          ? getBattleSkill(skillId)?.targetType ?? 'singleEnemy'
          : 'singleEnemy';
      wantsAlly = targetType === 'singleAlly';
    }
    const legal = s.participants
      .filter((p) => p.isAlive && (wantsAlly ? p.side === 'player' : p.side === 'enemy'))
      .map((p) => p.battleId);
    if (legal.length === 0) return;
    set({
      pendingActionType: actionType,
      pendingSkillId: skillId ?? null,
      pendingItemId: itemId ?? null,
      legalTargetIds: legal,
      // Only the enemy-target highlight tracks selectedTargetId.
      selectedTargetId: wantsAlly ? s.selectedTargetId : (legal.includes(s.selectedTargetId ?? '') ? s.selectedTargetId : legal[0]),
    });
  },

  cancelTargeting: () => set({ pendingActionType: null, pendingSkillId: null, pendingItemId: null, legalTargetIds: [] }),

  clearSpecialCutIn: () => set({ specialCutIn: null }),

  // Reposition a player fighter on the field by swapping slots with its neighbour
  // (free action — does not consume the turn). Lets the player adjust formation
  // positions at any time during their turn.
  moveParticipant: (battleId, dir) => {
    const s = get();
    if (s.state !== 'playerTurn') return;
    const players = s.participants.filter((p) => p.side === 'player');
    const me = players.find((p) => p.battleId === battleId);
    if (!me) return;
    const other = players.find((p) => p.slotId === me.slotId + dir);
    if (!other) return;
    const participants = s.participants.map((p) => {
      if (p.battleId === me.battleId) return { ...p, slotId: other.slotId };
      if (p.battleId === other.battleId) return { ...p, slotId: me.slotId };
      return p;
    });
    set({ participants });
  },

  confirmTarget: (battleId) => {
    const s = get();
    if (!s.pendingActionType || !s.activePlayerId) return;
    if (!s.legalTargetIds.includes(battleId)) return;
    const action: BattleAction = {
      id: `act_${logSeq + 1}`,
      actorBattleId: s.activePlayerId,
      actionType: s.pendingActionType,
      skillId: s.pendingSkillId ?? undefined,
      itemId: s.pendingItemId ?? undefined,
      targetBattleIds: [battleId],
    };
    const isEnemyTarget = s.participants.find((p) => p.battleId === battleId)?.side === 'enemy';
    set({
      selectedTargetId: isEnemyTarget ? battleId : s.selectedTargetId,
      pendingActionType: null,
      pendingSkillId: null,
      pendingItemId: null,
      legalTargetIds: [],
    });
    get().submitPlayerAction(action);
  },

  addBattleLog: (message, opts) => {
    const entry: BattleLogEntry = {
      ...makeLog(get().turnNumber, message, opts?.speakerId),
      generatedBy: opts?.generatedBy,
      modelName: opts?.modelName,
      needsReview: opts?.needsReview,
    };
    set((s) => ({ log: [...s.log, entry].slice(-MAX_LOG) }));
  },

  applyDamage: (targetBattleId, amount) => {
    set((s) => {
      const participants = cloneAll(s.participants);
      const t = participants.find((p) => p.battleId === targetBattleId);
      if (t) {
        t.currentHp = Math.max(0, t.currentHp - Math.max(0, amount));
        if (t.currentHp <= 0) t.isAlive = false;
      }
      return { participants };
    });
  },

  applyHealing: (targetBattleId, amount) => {
    set((s) => {
      const participants = cloneAll(s.participants);
      const t = participants.find((p) => p.battleId === targetBattleId);
      if (t && t.isAlive) t.currentHp = Math.min(t.maxHp, t.currentHp + Math.max(0, amount));
      return { participants };
    });
  },

  applyGuard: (actorBattleId, guardType) => {
    set((s) => {
      const participants = cloneAll(s.participants);
      const a = participants.find((p) => p.battleId === actorBattleId);
      if (a) {
        a.isDefending = true;
        a.guardType = guardType;
      }
      return { participants };
    });
  },

  gainSpecialGauge: (actorBattleId, amount) => {
    set((s) => {
      const participants = cloneAll(s.participants);
      const a = participants.find((p) => p.battleId === actorBattleId);
      if (a) a.specialGauge = Math.min(a.maxSpecialGauge, a.specialGauge + amount);
      return { participants };
    });
  },

  applyDirectorEvent: (eventType) => {
    const s = get();
    // Only meaningful mid-battle; cooldown prevents buff snowballing.
    if (s.state !== 'playerTurn' && s.state !== 'enemyTurn') return false;
    if (s.turnNumber - s.lastDirectorEventRound < DIRECTOR_EVENT_COOLDOWN_ROUNDS) return false;
    const effect = DIRECTOR_EVENT_EFFECTS[eventType];
    if (!effect) return false;

    const participants = cloneAll(s.participants);
    let touched = false;
    if (effect.kind === 'bossCharge') {
      participants.filter((p) => p.side === 'enemy' && p.isBoss && p.isAlive).forEach((b) => {
        b.specialGauge = Math.min(b.maxSpecialGauge, b.specialGauge + effect.magnitude);
        touched = true;
      });
    } else if (effect.kind === 'enemyDefenseUp') {
      participants.filter((p) => p.side === 'enemy' && p.isAlive).forEach((e) => {
        addStatusTo(e, 'defenseUp', effect.turns, effect.magnitude);
        touched = true;
      });
    } else if (effect.kind === 'allyAttackUp') {
      participants.filter((p) => p.side === 'player' && p.isAlive).forEach((a) => {
        addStatusTo(a, 'attackUp', effect.turns, effect.magnitude);
        touched = true;
      });
    }
    if (!touched) return false;

    const entry: BattleLogEntry = makeLog(s.turnNumber, effect.logText);
    set({ participants, log: [...s.log, entry].slice(-MAX_LOG), lastDirectorEventRound: s.turnNumber });
    return true;
  },

  // Low-level: resolve one action and commit participants + log (no turn flow).
  resolveAction: (action) => {
    const s = get();
    const participants = cloneAll(s.participants);
    const entries = resolveActionInto(participants, action, s.turnNumber, s.selectedTargetId);
    set({ participants, log: [...s.log, ...entries].slice(-MAX_LOG) });
  },

  submitPlayerAction: (action) => {
    const s = get();
    if (s.state !== 'playerTurn') return;
    if (action.actorBattleId !== s.activePlayerId) return;
    if (s.pendingActionType) set({ pendingActionType: null, pendingSkillId: null, pendingItemId: null, legalTargetIds: [] });

    if (action.actionType === 'escape') {
      if (!s.config.allowEscape) return;
      const entry = makeLog(s.turnNumber, 'You fled the battle!');
      set({ log: [...s.log, entry].slice(-MAX_LOG) });
      get().endBattle('none');
      return;
    }

    // Item: must own one; abort (no turn spent) otherwise.
    if (action.actionType === 'item') {
      if (!action.itemId || useInventoryStore.getState().getItemQuantity(action.itemId) < 1) return;
    }

    // Special move: needs a full gauge (no turn spent otherwise); play the cut-in.
    const caster = s.participants.find((p) => p.battleId === action.actorBattleId);
    if (action.actionType === 'specialMove') {
      const move = caster ? getSpecialMoveForYokai(caster.yokaiDefinitionId) : null;
      if (!caster || !move || caster.specialGauge < move.gaugeCost) return;
      set({ specialCutIn: { key: (cutInSeq += 1), name: caster.displayName, moveName: move.name, color: caster.color, line: pickSpecialLine(move) } });
    }

    // Phase 72 — enqueue the animation; the gameplay result resolves at the
    // 'apply' beat (or instantly when the queue is disabled / headless).
    const events = buildActionEvents(action, caster?.yokaiDefinitionId);
    useBattleAnimationStore.getState().enqueueEvents(events, () => applyPlayerAction(get, set, action));
  },

  switchYokai: (reserveInstanceId) => {
    const s = get();
    if (s.state !== 'playerTurn' || !s.activePlayerId) return;
    const actor = s.participants.find((p) => p.battleId === s.activePlayerId);
    if (!actor) return;
    // Cannot switch in someone already on the field.
    if (s.participants.some((p) => p.yokaiInstanceId === reserveInstanceId)) return;

    const newBattleId = `psw_${(switchSeq += 1)}`;
    const benched = s.bench.find((b) => b.yokaiInstanceId === reserveInstanceId);
    const incoming: BattleParticipant | null = benched
      ? { ...clone(benched), battleId: newBattleId, slotId: actor.slotId, side: 'player' }
      : buildParticipantFromInstance(reserveInstanceId, actor.slotId, newBattleId);
    if (!incoming) return;

    const participants = cloneAll(s.participants).map((p) => (p.battleId === actor.battleId ? incoming : p));
    const bench = [...s.bench.filter((b) => b.yokaiInstanceId !== reserveInstanceId), clone(actor)];
    applySquadEdit(s, set, participants, bench, `${actor.displayName} switched out for ${incoming.displayName}!`);
  },

  // Pull a fighter off the field (count −1). Consumes the active actor's turn.
  withdrawParticipant: (battleId) => {
    const s = get();
    if (s.state !== 'playerTurn' || !s.activePlayerId) return;
    const players = s.participants.filter((p) => p.side === 'player');
    if (players.filter((p) => p.isAlive).length <= 1) return; // keep at least one fighter
    const target = players.find((p) => p.battleId === battleId);
    if (!target) return;
    const remaining = cloneAll(s.participants).filter((p) => p.battleId !== target.battleId);
    // Re-pack player slot ids so the formation count stays contiguous.
    remaining.filter((p) => p.side === 'player').sort((a, b) => a.slotId - b.slotId).forEach((p, i) => { p.slotId = i; });
    const bench = [...s.bench.filter((b) => b.yokaiInstanceId !== target.yokaiInstanceId), clone(target)];
    applySquadEdit(s, set, remaining, bench, `${target.displayName} withdrew from battle.`);
  },

  // Bring a reserve onto a new field slot (count +1, up to 6). Consumes the turn.
  deployReserve: (reserveInstanceId) => {
    const s = get();
    if (s.state !== 'playerTurn' || !s.activePlayerId) return;
    const players = s.participants.filter((p) => p.side === 'player');
    if (players.length >= 6) return;
    if (s.participants.some((p) => p.yokaiInstanceId === reserveInstanceId)) return;
    const newBattleId = `psw_${(switchSeq += 1)}`;
    const benched = s.bench.find((b) => b.yokaiInstanceId === reserveInstanceId);
    const incoming: BattleParticipant | null = benched
      ? { ...clone(benched), battleId: newBattleId, slotId: players.length, side: 'player' }
      : buildParticipantFromInstance(reserveInstanceId, players.length, newBattleId);
    if (!incoming) return;
    const participants = [...cloneAll(s.participants), incoming];
    const bench = s.bench.filter((b) => b.yokaiInstanceId !== reserveInstanceId);
    applySquadEdit(s, set, participants, bench, `${incoming.displayName} joined the battle!`);
  },

  // Drive the next turn forward (mainly for external/scripted control). When it
  // is an enemy's turn this resolves the enemy phase via submitPlayerAction's path.
  advanceTurn: () => {
    const s = get();
    if (s.state !== 'playerTurn' || !s.activePlayerId) return;
    get().submitPlayerAction({
      id: `act_${logSeq + 1}`,
      actorBattleId: s.activePlayerId,
      actionType: 'wait',
      targetBattleIds: [],
    });
  },

  endBattle: (winner) => {
    const s = get();
    if (winner === 'player') {
      // Phase 99 — befriended enemies left as allies, not defeats: exclude from rewards/tracking.
      const enemyDefIds = Array.from(new Set(s.participants.filter((p) => p.side === 'enemy' && !p.befriended).map((p) => p.yokaiDefinitionId)));
      let summary: BattleRewardSummary | null = null;
      const discovered: string[] = [];
      let expGained = 0;
      const logLines: string[] = [];
      enemyDefIds.forEach((id) => {
        const outcome = applyVictoryOutcome(id);
        if (outcome) {
          summary = outcome.summary;
          expGained += outcome.summary.expGained;
          if (outcome.summary.codexDiscovered) discovered.push(id);
          logLines.push(...outcome.logLines);
        }
      });
      // Phase 92: grant the active editor encounter's custom rewards (items/exp/flags).
      applyEditorEncounterRewards();
      // Keep the legacy defeated-enemy tracking (read by triggers + recruitment).
      useEncounterStore.setState((es) => ({
        defeatedEnemyIds: Array.from(new Set([...es.defeatedEnemyIds, ...enemyDefIds])),
      }));
      const result: BattleResult = {
        winner: 'player',
        rewards: summary,
        defeatedEnemies: enemyDefIds,
        expGained,
        friendshipGained: 15,
        discoveredYokaiIds: discovered,
        questProgressEvents: [],
      };
      const entries = logLines.map((m) => makeLog(s.turnNumber, m));
      set({ state: 'won', result, rewardSummary: summary, log: [...s.log, ...entries].slice(-MAX_LOG) });
      autoSave();
    } else if (winner === 'enemy') {
      applyDefeatOutcome();
      set({
        state: 'lost',
        result: { winner: 'enemy', rewards: null, defeatedEnemies: [], expGained: 0, friendshipGained: 0, discoveredYokaiIds: [], questProgressEvents: [] },
      });
    } else {
      set({
        state: 'escaped',
        result: { winner: 'none', rewards: null, defeatedEnemies: [], expGained: 0, friendshipGained: 0, discoveredYokaiIds: [], questProgressEvents: [] },
      });
    }
    // Phase 92: the editor encounter (if any) is over — stop scoping the deep-wiring accessors.
    useEditorEncounterStore.getState().setActiveEncounter(null);
  },

  resetBattle: () => set({ ...IDLE }),
}));
