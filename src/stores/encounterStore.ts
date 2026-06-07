import { create } from 'zustand';
import {
  BattlePhase,
  BattleState,
  BattleVisualEventType,
  BattleMember,
  BossEncounter,
  BossPhase,
  LastDamageResult,
} from '../types/encounter';
import {
  SP_REGEN_PER_TURN,
  resolveSkill,
  tickMemberStatuses,
  tickEnemyStatuses,
  effectiveAttack,
  effectiveDefense,
  enemyEffectiveDefense,
  shieldAbsorb,
  consumeShield,
} from '../game/yokai/battleSkills';
import { getEnemyStats } from '../game/yokai/enemyStats';
import { applyVictoryOutcome } from '../game/battle/battleOutcome';
import { SEED_BOSS_ENCOUNTERS } from '../data/encounters';
import { useInventoryStore } from './inventoryStore';
import { autoSave } from '../game/save/autoSave';
import { useBossStrategyStore } from './bossStrategyStore';
import { getBossProfileByEnemyId } from '../data/bossProfiles';
import type { BossBattleModifiers } from '../types/boss';
import { getYokaiSkill } from '../data/yokaiSkills';
import { buildBattleMembers } from '../game/yokai/battleParty';
import { BATTLE_FRONT_LINE } from '../types/yokaiTeam';
import { getTribeMultiplier } from '../data/tribeAffinity';

const MAX_LOG_LINES = 6;
const PLAYER_RESOLVE_DELAY_MS = 650;
const ENEMY_RESOLVE_DELAY_MS = 850;
export const SOUL_MAX = 100;
const SOUL_PER_ATTACK = 34;
const SOUL_ON_HIT = 18;
const SOUL_ON_GUARD = 12;

// Battle item heal values (fallback 30).
const BATTLE_ITEM_HEAL: Record<string, number> = {
  item_chocolate_bar: 30,
  item_herbal_tea: 55,
  item_bean_bun: 25,
  item_rice_cracker_pack: 20,
};


function calcDamage(attack: number, defense: number): number {
  const variance = Math.floor(Math.random() * 5) - 2; // -2 to +2
  return Math.max(1, Math.floor(attack - defense / 2 + variance));
}

function bossModifiersFor(enemyId: string | null): BossBattleModifiers | null {
  if (!enemyId) return null;
  const profile = getBossProfileByEnemyId(enemyId);
  if (!profile) return null;
  return useBossStrategyStore.getState().getBattleModifiers(profile.id);
}

function appendLog(current: string[], ...lines: string[]): string[] {
  return [...current, ...lines].slice(-MAX_LOG_LINES);
}

function nextVisualEvent(currentId: number, type: BattleVisualEventType): Pick<BattleState, 'visualEventId' | 'visualEventType'> {
  return { visualEventId: currentId + 1, visualEventType: type };
}

function getBossEncounter(enemyId: string): BossEncounter | undefined {
  return SEED_BOSS_ENCOUNTERS.find((boss) => boss.enemyYokaiId === enemyId);
}

function getBossPhase(enemyId: string, enemyHp: number, enemyMaxHp: number): BossPhase | null {
  const boss = getBossEncounter(enemyId);
  if (!boss || enemyMaxHp <= 0) return null;
  const hpPercent = enemyHp / enemyMaxHp;
  if (hpPercent <= boss.phaseThreeHpPercent) return 3;
  if (hpPercent <= boss.phaseTwoHpPercent) return 2;
  return 1;
}

function getBossAttackMultiplier(phase: BossPhase | null): number {
  if (phase === 3) return 1.8;
  if (phase === 2) return 1.35;
  return 1;
}

function getBossPhaseLabel(phase: BossPhase | null): string {
  if (phase === 3) return 'Phase 3: Final Burst';
  if (phase === 2) return 'Phase 2: Pressure';
  if (phase === 1) return 'Phase 1: Guarded';
  return '';
}

// ── Party helpers ─────────────────────────────────────────────────────────────
function frontLiving(members: BattleMember[]): BattleMember[] {
  return members.filter((m) => !m.fainted).slice(0, BATTLE_FRONT_LINE);
}

// playerHp/playerMaxHp mirror the lead front member for legacy/compat reads.
function mirror(members: BattleMember[]): { playerHp: number; playerMaxHp: number } {
  const lead = frontLiving(members)[0] ?? members[0];
  return { playerHp: lead?.hp ?? 0, playerMaxHp: lead?.maxHp ?? 1 };
}

const EMPTY_BATTLE: BattleState = {
  playerHp: 1,
  playerMaxHp: 1,
  playerDefending: false,
  enemyHp: 0,
  enemyMaxHp: 0,
  bossPhase: null,
  visualEventId: 0,
  visualEventType: 'None',
  battleLog: [],
  rewardItemId: null,
  rewardSummary: null,
  members: [],
  enemyName: '',
  enemyStatuses: [],
  lastDamageResult: null,
};

interface EncounterState extends BattleState {
  isInEncounter: boolean;
  currentEnemyId: string | null;
  battlePhase: BattlePhase;
  defeatedEnemyIds: string[];
  startEncounter: (enemyId: string) => void;
  endEncounter: () => void;
  attackEnemy: () => void;
  castSoultimate: (instanceId: string) => void;
  castSkill: (instanceId: string, skillId: string) => void;
  guard: () => void;
  consumeBattleItem: (itemId: string) => void;
  rotateWheel: () => void;
  analyze: () => void;
  run: () => void;
  healAllMembers: (pct: number) => void;
  isEnemyDefeated: (enemyId: string) => boolean;
}

export const useEncounterStore = create<EncounterState>((set, get) => ({
  isInEncounter: false,
  currentEnemyId: null,
  battlePhase: 'None',
  defeatedEnemyIds: [],
  ...EMPTY_BATTLE,

  startEncounter: (enemyId) => {
    const stats = getEnemyStats(enemyId);
    if (!stats) {
      console.warn(`[EncounterStore] No stats for enemy: ${enemyId}`);
      return;
    }
    if (get().isInEncounter || get().defeatedEnemyIds.includes(enemyId)) return;

    const boss = getBossEncounter(enemyId);
    const bossProfile = getBossProfileByEnemyId(enemyId);
    const mods = bossProfile ? useBossStrategyStore.getState().getBattleModifiers(bossProfile.id) : null;
    const effectiveMaxHp = mods ? Math.max(1, Math.round(stats.maxHp * (1 - mods.hpReductionPct))) : stats.maxHp;

    const members = buildBattleMembers();

    const battleLog: string[] = [
      boss
        ? `${stats.displayName} blocks the way!`
        : `A hostile ${stats.displayName} stepped forward.`,
      `Your team of ${members.length} answers the call.`,
    ];
    if (bossProfile && mods) {
      const discovered = useBossStrategyStore.getState().getPreparation(bossProfile.id)?.discoveredWeaknessIds ?? [];
      const notes: string[] = [];
      if (mods.hpReductionPct > 0) notes.push(`HP −${Math.round(mods.hpReductionPct * 100)}%`);
      if (mods.defenseReductionPct > 0) notes.push(`DEF −${Math.round(mods.defenseReductionPct * 100)}%`);
      if (mods.attackReductionPct > 0) notes.push(`ATK −${Math.round(mods.attackReductionPct * 100)}%`);
      if (mods.playerDamageBonusPct > 0) notes.push(`DMG +${Math.round(mods.playerDamageBonusPct * 100)}%`);
      if (mods.specialBlocked) notes.push('special blocked');
      if (notes.length > 0) battleLog.push(`Preparation pays off — ${bossProfile.name} is weakened: ${notes.join(', ')}.`);
      if (discovered.length > 0) battleLog.push(`Known weaknesses exploited (${discovered.length}).`);
    }

    set({
      isInEncounter: true,
      currentEnemyId: enemyId,
      battlePhase: 'PlayerTurn',
      playerDefending: false,
      enemyHp: effectiveMaxHp,
      enemyMaxHp: effectiveMaxHp,
      enemyName: stats.displayName,
      enemyStatuses: [],
      members,
      ...mirror(members),
      bossPhase: boss ? 1 : null,
      battleLog,
      rewardItemId: null,
      rewardSummary: null,
      visualEventId: 0,
      visualEventType: 'None',
    });
  },

  endEncounter: () => {
    const { battlePhase, members } = get();
    // Defeat: revive all fainted members to 15% HP so they can still fight next time.
    const recoveredMembers = battlePhase === 'Defeat'
      ? members.map((m) => m.fainted ? { ...m, fainted: false, hp: Math.max(1, Math.floor(m.maxHp * 0.15)) } : m)
      : members;
    set({ isInEncounter: false, currentEnemyId: null, battlePhase: 'None', ...EMPTY_BATTLE, members: recoveredMembers });
  },

  attackEnemy: () => {
    const st = get();
    if (st.battlePhase !== 'PlayerTurn' || !st.currentEnemyId) return;
    const enemyStats = getEnemyStats(st.currentEnemyId);
    if (!enemyStats) return;
    const mods = bossModifiersFor(st.currentEnemyId);
    const front = frontLiving(st.members);
    if (front.length === 0) return;

    const members = st.members.map((m) => ({ ...m }));
    // Enemy defense after its defenseDown debuffs, then boss-prep reduction.
    const baseDef = enemyEffectiveDefense(enemyStats.defense, st.enemyStatuses);
    const targetDef = mods ? baseDef * (1 - mods.defenseReductionPct) : baseDef;
    // Active member (front[0]) deals full damage; supporting members add 15% each.
    const active = front[0];
    const activeAtk = effectiveAttack(active); // includes attackUp buffs
    const activeRaw = (mods ? activeAtk * (1 + mods.playerDamageBonusPct) : activeAtk)
      + Math.floor((front.length - 1) * activeAtk * 0.15);
    const { multiplier: tribeMult, label: tribeLabel } = getTribeMultiplier(active.tribe, enemyStats.tribe);
    const total = Math.max(1, Math.round(calcDamage(activeRaw, targetDef) * tribeMult));
    // All front members gain soul regardless of who attacks.
    front.forEach((fm) => {
      const mm = members.find((x) => x.instanceId === fm.instanceId);
      if (mm) mm.soul = Math.min(SOUL_MAX, mm.soul + SOUL_PER_ATTACK);
    });

    const newEnemyHp = Math.max(0, st.enemyHp - total);
    const nextBossPhase = getBossPhase(st.currentEnemyId, newEnemyHp, st.enemyMaxHp);
    const phaseChanged = nextBossPhase !== null && nextBossPhase !== st.bossPhase;
    const supportNote = front.length > 1 ? ` (${front.length - 1} ally supporting)` : '';
    const log = appendLog(
      st.battleLog,
      `${active.name} strikes for ${total} damage!${supportNote}`,
      ...(tribeLabel ? [tribeLabel] : []),
      ...(phaseChanged ? [`${st.enemyName} shifts to ${getBossPhaseLabel(nextBossPhase)}.`] : []),
    );

    if (newEnemyHp <= 0) {
      runVictory(st.currentEnemyId, members, log, 'PlayerAttack');
      return;
    }

    set({
      ...nextVisualEvent(st.visualEventId, 'PlayerAttack'),
      members,
      ...mirror(members),
      enemyHp: newEnemyHp,
      bossPhase: nextBossPhase,
      battleLog: log,
      battlePhase: 'Resolving',
      lastDamageResult: { playerDealt: total, enemyDealt: 0 },
    });
    scheduleEnemyTurnStart();
  },

  castSoultimate: (instanceId) => {
    const st = get();
    if (st.battlePhase !== 'PlayerTurn' || !st.currentEnemyId) return;
    const front = frontLiving(st.members);
    const m = front.find((x) => x.instanceId === instanceId);
    if (!m || m.soul < SOUL_MAX) return;

    const enemyStats = getEnemyStats(st.currentEnemyId);
    if (!enemyStats) return;
    const skill = m.soultimateSkillId ? getYokaiSkill(m.soultimateSkillId) : null;
    const members = st.members.map((x) => ({ ...x }));
    const self = members.find((x) => x.instanceId === instanceId);
    if (self) self.soul = 0;

    const skillName = skill?.name ?? 'Soultimate';
    let newEnemyHp = st.enemyHp;
    let line: string;

    const isSupport = skill && (skill.skillType === 'heal' || skill.skillType === 'shield' || skill.skillType === 'revive');
    if (isSupport) {
      const amount = skill && skill.power > 0 ? skill.power : 45;
      if (skill && skill.skillType === 'revive') {
        const fallen = members.filter((x) => x.fainted).sort((a, b) => a.maxHp - b.maxHp)[0];
        if (fallen) { fallen.fainted = false; fallen.hp = Math.max(1, Math.round(fallen.maxHp * 0.5)); }
        line = `${m.name} unleashes ${skillName} — a fallen ally returns!`;
      } else {
        frontLiving(members).forEach((fm) => { fm.hp = Math.min(fm.maxHp, fm.hp + amount); });
        line = `${m.name} unleashes ${skillName} — the team is mended (+${amount} HP)!`;
      }
    } else {
      const mods = bossModifiersFor(st.currentEnemyId);
      const power = skill?.power ?? 60;
      const atkMult = 1 + (m.statuses.reduce((acc, s) => (s.kind === 'attackUp' ? acc + s.magnitude : acc), 0));
      const raw = (m.spirit * 1.5 + power) * atkMult * (mods ? 1 + mods.playerDamageBonusPct : 1);
      const baseDef = enemyEffectiveDefense(enemyStats.defense, st.enemyStatuses);
      const def = mods ? baseDef * (1 - mods.defenseReductionPct) : baseDef;
      const { multiplier: tribeMult, label: tribeLabel } = getTribeMultiplier(m.tribe, enemyStats.tribe);
      const dmg = Math.max(1, Math.round(calcDamage(raw, def) * tribeMult));
      newEnemyHp = Math.max(0, st.enemyHp - dmg);
      line = `${m.name}'s Soultimate ${skillName} blasts for ${dmg} damage!${tribeLabel ? ` ${tribeLabel}` : ''}`;
    }

    const nextBossPhase = getBossPhase(st.currentEnemyId, newEnemyHp, st.enemyMaxHp);
    const log = appendLog(st.battleLog, line);

    if (newEnemyHp <= 0) {
      runVictory(st.currentEnemyId, members, log, 'PlayerSoultimate');
      return;
    }

    set({
      ...nextVisualEvent(st.visualEventId, 'PlayerSoultimate'),
      members,
      ...mirror(members),
      enemyHp: newEnemyHp,
      bossPhase: nextBossPhase,
      battleLog: log,
      battlePhase: 'Resolving',
      lastDamageResult: { playerDealt: isSupport ? 0 : (st.enemyHp - newEnemyHp), enemyDealt: 0 },
    });
    scheduleEnemyTurnStart();
  },

  // Phase 62 — cast a learned skill (SP + cooldown gated). Damage/heal/buff/debuff/
  // status all resolve in the pure battleSkills engine; the store applies the patch.
  castSkill: (instanceId, skillId) => {
    const st = get();
    if (st.battlePhase !== 'PlayerTurn' || !st.currentEnemyId) return;
    const front = frontLiving(st.members);
    const caster = front.find((x) => x.instanceId === instanceId);
    if (!caster || !caster.learnedSkillIds.includes(skillId)) return;
    const skill = getYokaiSkill(skillId);
    if (!skill || caster.sp < skill.cost || (caster.cooldowns[skillId] ?? 0) > 0) return;
    const enemyStats = getEnemyStats(st.currentEnemyId);
    if (!enemyStats) return;
    const mods = bossModifiersFor(st.currentEnemyId);

    const result = resolveSkill({
      skill,
      casterId: instanceId,
      members: st.members,
      frontIds: new Set(front.map((f) => f.instanceId)),
      enemyDefense: enemyStats.defense,
      enemyTribe: enemyStats.tribe,
      enemyStatuses: st.enemyStatuses,
      damageBonusPct: mods?.playerDamageBonusPct ?? 0,
      defenseReductionPct: mods?.defenseReductionPct ?? 0,
    });

    // Spend SP + set the skill's cooldown on the caster.
    const members = result.members.map((mm) =>
      mm.instanceId === instanceId
        ? { ...mm, sp: Math.max(0, mm.sp - skill.cost), cooldowns: { ...mm.cooldowns, [skillId]: skill.cooldown } }
        : mm,
    );

    const newEnemyHp = Math.max(0, st.enemyHp + result.enemyHpDelta);
    const enemyStatuses = [...st.enemyStatuses, ...result.enemyStatusesToAdd];
    const nextBossPhase = getBossPhase(st.currentEnemyId, newEnemyHp, st.enemyMaxHp);
    const phaseChanged = nextBossPhase !== null && nextBossPhase !== st.bossPhase;
    const log = appendLog(
      st.battleLog,
      result.logLine,
      ...(phaseChanged ? [`${st.enemyName} shifts to ${getBossPhaseLabel(nextBossPhase)}.`] : []),
    );

    if (newEnemyHp <= 0) {
      runVictory(st.currentEnemyId, members, log, 'PlayerSkill');
      return;
    }

    set({
      ...nextVisualEvent(st.visualEventId, 'PlayerSkill'),
      members,
      ...mirror(members),
      enemyHp: newEnemyHp,
      enemyStatuses,
      bossPhase: nextBossPhase,
      battleLog: log,
      battlePhase: 'Resolving',
      lastDamageResult: { playerDealt: result.damageDealt, enemyDealt: 0 },
    });
    scheduleEnemyTurnStart();
  },

  guard: () => {
    const st = get();
    if (st.battlePhase !== 'PlayerTurn' || !st.currentEnemyId) return;
    const active = frontLiving(st.members)[0];
    if (!active) return;
    const members = st.members.map((m) =>
      m.instanceId === active.instanceId
        ? { ...m, guarding: true, soul: Math.min(SOUL_MAX, m.soul + SOUL_ON_GUARD) }
        : m,
    );
    set({
      ...nextVisualEvent(st.visualEventId, 'PlayerDefend'),
      members,
      ...mirror(members),
      battlePhase: 'Resolving',
      battleLog: appendLog(st.battleLog, `${active.name} braces for the hit!`),
    });
    scheduleEnemyTurnStart();
  },

  consumeBattleItem: (itemId) => {
    const st = get();
    if (st.battlePhase !== 'PlayerTurn' || !st.currentEnemyId) return;
    const inv = useInventoryStore.getState();
    if (!inv.hasItem(itemId) || !inv.useItem(itemId)) {
      set({ battleLog: appendLog(st.battleLog, 'That item is not available.') });
      return;
    }
    const heal = BATTLE_ITEM_HEAL[itemId] ?? 30;
    const members = st.members.map((m) => ({ ...m }));
    // Target the most-hurt living front member.
    const living = frontLiving(members).filter((m) => m.hp < m.maxHp).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
    const target = living[0] ?? frontLiving(members)[0];
    let line = 'The item had no effect.';
    if (target) {
      const before = target.hp;
      target.hp = Math.min(target.maxHp, target.hp + heal);
      line = `${target.name} recovered ${target.hp - before} HP.`;
    }
    set({
      ...nextVisualEvent(st.visualEventId, 'PlayerItem'),
      members,
      ...mirror(members),
      battlePhase: 'Resolving',
      battleLog: appendLog(st.battleLog, line),
    });
    scheduleEnemyTurnStart();
  },

  rotateWheel: () => {
    const st = get();
    if (st.battlePhase !== 'PlayerTurn' || st.members.length <= 1) return;
    const members = [...st.members.slice(1), st.members[0]];
    set({ members, ...mirror(members), battleLog: appendLog(st.battleLog, 'You spin the yokai wheel.') });
  },

  analyze: () => {
    const st = get();
    if (st.battlePhase !== 'PlayerTurn' || !st.currentEnemyId) return;
    const e = getEnemyStats(st.currentEnemyId);
    if (!e) return;
    const phaseLabel = st.bossPhase ? ` · ${getBossPhaseLabel(st.bossPhase)}` : '';
    set({
      ...nextVisualEvent(st.visualEventId, 'Analyze'),
      battleLog: appendLog(st.battleLog, `${e.displayName}: HP ${st.enemyHp}/${st.enemyMaxHp}, ATK ${e.attack}, DEF ${e.defense}${phaseLabel}.`),
    });
  },

  run: () => {
    set({ isInEncounter: false, currentEnemyId: null, battlePhase: 'None', ...EMPTY_BATTLE });
  },

  healAllMembers: (pct) => {
    const members = get().members.map((m) =>
      m.fainted ? m : { ...m, hp: Math.min(m.maxHp, m.hp + Math.max(1, Math.floor(m.maxHp * pct))) },
    );
    set({ members, ...mirror(members) });
  },

  isEnemyDefeated: (enemyId) => get().defeatedEnemyIds.includes(enemyId),
}));

// ── Victory pipeline (ported; grants exp/friendship/codex/quests/flags) ───────
function runVictory(
  enemyId: string,
  members: BattleMember[],
  baseLog: string[],
  visual: BattleVisualEventType,
): void {
  // Phase 67: the reward pipeline now lives in a shared module so the new battle
  // core and this legacy battle grant identical consequences.
  const outcome = applyVictoryOutcome(enemyId);
  if (!outcome) return;
  const { summary, logLines } = outcome;

  useEncounterStore.setState((state) => ({
    ...nextVisualEvent(state.visualEventId, visual),
    members,
    ...mirror(members),
    enemyHp: 0,
    battlePhase: 'Victory',
    rewardItemId: summary.itemRewardId,
    rewardSummary: summary,
    battleLog: appendLog(baseLog, ...logLines),
    defeatedEnemyIds: state.defeatedEnemyIds.includes(enemyId)
      ? state.defeatedEnemyIds
      : [...state.defeatedEnemyIds, enemyId],
  }));
  autoSave();
}

// Phase 62 — start-of-player-turn upkeep: regen heals, buff/shield turns decay,
// SP regenerates and skill cooldowns count down.
function applyPlayerUpkeep(members: BattleMember[]): { members: BattleMember[]; logLines: string[] } {
  const logLines: string[] = [];
  const out = members.map((m) => {
    if (m.fainted) return m;
    const { member, healed } = tickMemberStatuses(m);
    const cooldowns: Record<string, number> = {};
    for (const [k, v] of Object.entries(member.cooldowns)) {
      if (v - 1 > 0) cooldowns[k] = v - 1;
    }
    if (healed > 0) logLines.push(`${member.name} regenerates ${healed} HP.`);
    return { ...member, cooldowns, sp: Math.min(member.maxSp, member.sp + SP_REGEN_PER_TURN) };
  });
  return { members: out, logLines };
}

// ── Enemy turn scheduling ─────────────────────────────────────────────────────
function scheduleEnemyTurnStart(): void {
  setTimeout(() => {
    if (useEncounterStore.getState().battlePhase !== 'Resolving') return;
    useEncounterStore.setState({ battlePhase: 'EnemyTurn' });
    scheduleEnemyTurnResolution();
  }, PLAYER_RESOLVE_DELAY_MS);
}

function scheduleEnemyTurnResolution(): void {
  setTimeout(() => {
    const st = useEncounterStore.getState();
    if (st.battlePhase !== 'EnemyTurn' || !st.currentEnemyId) return;
    const enemyStats = getEnemyStats(st.currentEnemyId);
    if (!enemyStats) return;
    const mods = bossModifiersFor(st.currentEnemyId);

    // 1) Enemy status tick: burn/poison damage + stun detection, turns decay.
    const enemyTick = tickEnemyStatuses(st.enemyStatuses);
    let enemyHp = st.enemyHp;
    let preLog = st.battleLog;
    if (enemyTick.dotDamage > 0) {
      enemyHp = Math.max(0, enemyHp - enemyTick.dotDamage);
      preLog = appendLog(preLog, `${st.enemyName} takes ${enemyTick.dotDamage} status damage.`);
    }
    // A damage-over-time effect finished the enemy off.
    if (enemyHp <= 0) {
      runVictory(st.currentEnemyId, st.members, preLog, 'PlayerAttack');
      return;
    }

    const front = frontLiving(st.members);
    if (front.length === 0) {
      useEncounterStore.setState({ battlePhase: 'Defeat', enemyHp, enemyStatuses: enemyTick.statuses, battleLog: appendLog(preLog, 'Your whole team has fainted...') });
      return;
    }

    // 2) A stunned enemy skips its attack; the player's upkeep still runs.
    if (enemyTick.stunned) {
      const upkeep = applyPlayerUpkeep(st.members);
      useEncounterStore.setState({
        ...nextVisualEvent(st.visualEventId, 'EnemyAttack'),
        members: upkeep.members,
        ...mirror(upkeep.members),
        enemyHp,
        enemyStatuses: enemyTick.statuses,
        battlePhase: 'PlayerTurn',
        battleLog: appendLog(preLog, `${st.enemyName} is stunned and cannot act!`, ...upkeep.logLines),
        lastDamageResult: { playerDealt: 0, enemyDealt: 0 },
      });
      return;
    }

    // 3) Enemy attacks a random front member — after effective defense + shield.
    const target = front[Math.floor(Math.random() * front.length)];
    const bossMult = mods?.specialBlocked ? 1 : getBossAttackMultiplier(st.bossPhase);
    const enemyAtk = mods ? enemyStats.attack * (1 - mods.attackReductionPct) : enemyStats.attack;
    const def = effectiveDefense(target) * (target.guarding ? 2 : 1);
    let dmg = calcDamage(enemyAtk * bossMult, def);
    if (mods) dmg = Math.max(1, Math.round(dmg * (1 - mods.partySurvivalPct)));
    const absorb = shieldAbsorb(target);
    const shielded = absorb > 0;
    if (shielded) dmg = Math.max(0, dmg - absorb);

    // Apply damage; clear guard (only lasts one enemy turn) and grant a little soul.
    const members = st.members.map((m) => ({ ...m, guarding: false }));
    const mm = members.find((x) => x.instanceId === target.instanceId);
    let faintedName: string | null = null;
    if (mm) {
      if (shielded) mm.statuses = consumeShield(mm).statuses;
      mm.hp = Math.max(0, mm.hp - dmg);
      mm.soul = Math.min(SOUL_MAX, mm.soul + SOUL_ON_HIT);
      if (mm.hp === 0 && !mm.fainted) { mm.fainted = true; faintedName = mm.name; }
    }

    const allFainted = members.every((m) => m.fainted);
    const log = appendLog(
      preLog,
      `${st.enemyName} attacks ${target.name} for ${dmg} damage${target.guarding ? ' (guarded!)' : ''}${shielded ? ' (shielded!)' : ''}.`,
      ...(faintedName ? [`${faintedName} fainted!`] : []),
    );

    const damageResult: LastDamageResult = { playerDealt: 0, enemyDealt: dmg };
    if (allFainted) {
      useEncounterStore.setState({
        ...nextVisualEvent(st.visualEventId, 'EnemyAttack'),
        members,
        ...mirror(members),
        enemyHp,
        enemyStatuses: enemyTick.statuses,
        battlePhase: 'Defeat',
        battleLog: appendLog(log, 'Your whole team has fainted...'),
        lastDamageResult: damageResult,
      });
    } else {
      // The player's turn begins — run member upkeep (regen / SP / cooldowns).
      const upkeep = applyPlayerUpkeep(members);
      useEncounterStore.setState({
        ...nextVisualEvent(st.visualEventId, 'EnemyAttack'),
        members: upkeep.members,
        ...mirror(upkeep.members),
        enemyHp,
        enemyStatuses: enemyTick.statuses,
        battlePhase: 'PlayerTurn',
        battleLog: appendLog(log, ...upkeep.logLines),
        lastDamageResult: damageResult,
      });
    }
  }, ENEMY_RESOLVE_DELAY_MS);
}
