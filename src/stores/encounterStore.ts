import { create } from 'zustand';
import {
  BattlePhase,
  BattleAction,
  BattleState,
  BattleVisualEventType,
  BossEncounter,
  BossPhase,
} from '../types/encounter';
import { SEED_ENEMIES } from '../data/enemies';
import { SEED_BOSS_ENCOUNTERS } from '../data/encounters';
import { SEED_DAILY_QUESTS } from '../data/dailyQuests';
import { useCodexStore } from './codexStore';
import { useInventoryStore } from './inventoryStore';
import { useProgressionStore } from './progressionStore';
import { useFriendshipStore } from './friendshipStore';
import { FRIENDSHIP_GAINS } from '../types/yokaiSocial';
import { useQuestStore } from './questStore';
import { useWorldStore } from './worldStore';
import { useDailyQuestStore } from './dailyQuestStore';
import { autoSave } from '../game/save/autoSave';
import { grantExpToActiveParty } from '../game/yokai/grantPartyExp';
import { useBossStrategyStore } from './bossStrategyStore';
import { getBossProfileByEnemyId } from '../data/bossProfiles';
import type { BossBattleModifiers } from '../types/boss';
import { useYokaiTeamStore } from './yokaiTeamStore';
import { useYokaiRosterStore } from './yokaiRosterStore';
import { useFlagStore } from './flagStore';
import { getYokaiDefinition } from '../data/yokaiDefinitions';
import { notifyYokaiQuestProgress } from '../game/quest/yokaiQuestTracker';

const PLAYER_MAX_HP = 50; // base HP used for EMPTY_BATTLE reset state
const MAX_LOG_LINES = 6;
const PLAYER_RESOLVE_DELAY_MS = 650;
const ENEMY_RESOLVE_DELAY_MS = 850;
const BATTLE_HEAL_ITEM_ID = 'item_chocolate_bar';
const BATTLE_HEAL_AMOUNT = 30;
const ENEMY_OBJECTIVE_REWARDS: Record<string, { questId: string; objectiveId: string }> = {
  yokai_receipt_sprite_placeholder: {
    questId: 'quest_shopping_snack_run',
    objectiveId: 'obj_defeat_receipt_sprite',
  },
};

function calcDamage(attack: number, defense: number): number {
  const variance = Math.floor(Math.random() * 5) - 2; // -2 to +2
  return Math.max(1, Math.floor(attack - defense / 2 + variance));
}

// Phase 38: resolve active boss-strategy weakening for a given enemy (null if none).
function bossModifiersFor(enemyId: string | null): BossBattleModifiers | null {
  if (!enemyId) return null;
  const profile = getBossProfileByEnemyId(enemyId);
  if (!profile) return null;
  return useBossStrategyStore.getState().getBattleModifiers(profile.id);
}

function appendLog(current: string[], ...lines: string[]): string[] {
  return [...current, ...lines].slice(-MAX_LOG_LINES);
}

function nextVisualEvent(
  currentId: number,
  type: BattleVisualEventType
): Pick<BattleState, 'visualEventId' | 'visualEventType'> {
  return {
    visualEventId: currentId + 1,
    visualEventType: type,
  };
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

const EMPTY_BATTLE: BattleState = {
  playerHp: PLAYER_MAX_HP,
  playerMaxHp: PLAYER_MAX_HP,
  playerDefending: false,
  enemyHp: 0,
  enemyMaxHp: 0,
  bossPhase: null,
  visualEventId: 0,
  visualEventType: 'None',
  battleLog: [],
  rewardItemId: null,
  rewardSummary: null,
};

interface EncounterState extends BattleState {
  isInEncounter: boolean;
  currentEnemyId: string | null;
  battlePhase: BattlePhase;
  defeatedEnemyIds: string[];
  startEncounter: (enemyId: string) => void;
  endEncounter: () => void;
  performPlayerAction: (action: BattleAction) => void;
  isEnemyDefeated: (enemyId: string) => boolean;
}

export const useEncounterStore = create<EncounterState>((set, get) => ({
  isInEncounter: false,
  currentEnemyId: null,
  battlePhase: 'None',
  defeatedEnemyIds: [],
  ...EMPTY_BATTLE,

  startEncounter: (enemyId) => {
    const stats = SEED_ENEMIES[enemyId];
    if (!stats) {
      console.warn(`[EncounterStore] No stats for enemy: ${enemyId}`);
      return;
    }
    if (get().isInEncounter || get().defeatedEnemyIds.includes(enemyId)) return;

    const boss = getBossEncounter(enemyId);
    const playerStats = useProgressionStore.getState().getPlayerStats();

    // Phase 38: apply boss strategy weakening (HP reduction up front; the rest at action time).
    const bossProfile = getBossProfileByEnemyId(enemyId);
    const mods = bossProfile ? useBossStrategyStore.getState().getBattleModifiers(bossProfile.id) : null;
    const effectiveMaxHp = mods ? Math.max(1, Math.round(stats.maxHp * (1 - mods.hpReductionPct))) : stats.maxHp;

    const battleLog: string[] = [
      boss
        ? `${boss.displayName} blocks the old library route.`
        : `A hostile ${stats.displayName} stepped forward.`,
    ];
    if (bossProfile && mods) {
      const discovered = useBossStrategyStore.getState().getPreparation(bossProfile.id)?.discoveredWeaknessIds ?? [];
      const notes: string[] = [];
      if (mods.hpReductionPct > 0) notes.push(`HP −${Math.round(mods.hpReductionPct * 100)}%`);
      if (mods.defenseReductionPct > 0) notes.push(`DEF −${Math.round(mods.defenseReductionPct * 100)}%`);
      if (mods.attackReductionPct > 0) notes.push(`ATK −${Math.round(mods.attackReductionPct * 100)}%`);
      if (mods.playerDamageBonusPct > 0) notes.push(`Your DMG +${Math.round(mods.playerDamageBonusPct * 100)}%`);
      if (mods.specialBlocked) notes.push('special blocked');
      if (notes.length > 0) battleLog.push(`Preparation pays off — ${bossProfile.name} is weakened: ${notes.join(', ')}.`);
      if (discovered.length > 0) battleLog.push(`Known weaknesses exploited (${discovered.length}).`);
    }

    set({
      isInEncounter: true,
      currentEnemyId: enemyId,
      battlePhase: 'PlayerTurn',
      playerHp: playerStats.maxHp,
      playerMaxHp: playerStats.maxHp,
      playerDefending: false,
      enemyHp: effectiveMaxHp,
      enemyMaxHp: effectiveMaxHp,
      bossPhase: boss ? 1 : null,
      battleLog,
      rewardItemId: null,
      rewardSummary: null,
    });
  },

  endEncounter: () => {
    set({
      isInEncounter: false,
      currentEnemyId: null,
      battlePhase: 'None',
      ...EMPTY_BATTLE,
    });
  },

  performPlayerAction: (action) => {
    const {
      battlePhase,
      currentEnemyId,
      playerHp,
      playerMaxHp,
      enemyHp,
      enemyMaxHp,
      bossPhase,
      visualEventId,
      battleLog,
    } = get();

    if (battlePhase !== 'PlayerTurn' || !currentEnemyId) return;

    const enemyStats = SEED_ENEMIES[currentEnemyId];
    const enemyName = enemyStats.displayName;

    // ── Analyze ──
    if (action === 'Analyze') {
      const phaseLabel = bossPhase ? ` · ${getBossPhaseLabel(bossPhase)}` : '';
      set({
        ...nextVisualEvent(visualEventId, 'Analyze'),
        battleLog: appendLog(
          battleLog,
          `${enemyStats.displayName}: HP ${enemyHp}/${enemyMaxHp}, ATK ${enemyStats.attack}, DEF ${enemyStats.defense}${phaseLabel}.`
        ),
      });
      return;
    }

    // ── Run ──
    if (action === 'Run') {
      set({
        isInEncounter: false,
        currentEnemyId: null,
        battlePhase: 'None',
        ...EMPTY_BATTLE,
      });
      return;
    }

    // ── Item ──
    if (action === 'Item') {
      const inventory = useInventoryStore.getState();
      if (!inventory.hasItem(BATTLE_HEAL_ITEM_ID)) {
        set({
          battleLog: appendLog(battleLog, 'No battle snack is available.'),
        });
        return;
      }

      const used = inventory.useItem(BATTLE_HEAL_ITEM_ID);
      if (!used) return;

      const newPlayerHp = Math.min(playerMaxHp, playerHp + BATTLE_HEAL_AMOUNT);
      const restored = newPlayerHp - playerHp;
      set({
        ...nextVisualEvent(visualEventId, 'PlayerItem'),
        playerHp: newPlayerHp,
        battlePhase: 'Resolving',
        battleLog: appendLog(
          battleLog,
          `You used Chocolate Bar. Restored ${restored} HP.`
        ),
      });
      _scheduleEnemyTurnStart(enemyStats, enemyName);
      return;
    }

    // ── Defend ──
    if (action === 'Defend') {
      set({
        ...nextVisualEvent(visualEventId, 'PlayerDefend'),
        playerDefending: true,
        battlePhase: 'Resolving',
        battleLog: appendLog(
          battleLog,
          'You brace for the attack! Defense is doubled for the next hit.'
        ),
      });
      _scheduleEnemyTurnStart(enemyStats, enemyName);
      return;
    }

    // ── Attack / Skill ──
    const isSkill = action === 'Skill';
    const scaledAttack = useProgressionStore.getState().getPlayerStats().attack;
    // Phase 38: boss weakening — lower its defense and boost player damage.
    const atkMods = bossModifiersFor(currentEnemyId);
    const rawAttackBase = isSkill ? scaledAttack * 1.5 : scaledAttack;
    const rawAttack = atkMods ? rawAttackBase * (1 + atkMods.playerDamageBonusPct) : rawAttackBase;
    const targetDefense = atkMods ? enemyStats.defense * (1 - atkMods.defenseReductionPct) : enemyStats.defense;
    const damage = calcDamage(rawAttack, targetDefense);
    const actionLabel = isSkill ? enemyStats.playerSkillName : 'Attack';
    const newEnemyHp = Math.max(0, enemyHp - damage);
    const nextBossPhase = getBossPhase(currentEnemyId, newEnemyHp, enemyMaxHp);
    const phaseChanged = nextBossPhase !== null && nextBossPhase !== bossPhase;
    const log = appendLog(
      battleLog,
      `You used ${actionLabel}! Dealt ${damage} damage.`,
      ...(phaseChanged ? [`${enemyStats.displayName} shifts to ${getBossPhaseLabel(nextBossPhase)}.`] : [])
    );

    if (newEnemyHp <= 0) {
      // Victory — unlock codex, grant loot, award EXP + friendship
      const codexDiscovered = !useCodexStore.getState().isUnlocked(currentEnemyId);
      if (codexDiscovered) {
        useDailyQuestStore.getState().recordTaskProgress('discoverYokai');
      }
      useCodexStore.getState().unlockYokai(currentEnemyId);
      const loot = enemyStats.lootItemId ?? null;
      if (loot) {
        useInventoryStore.getState().addItem(loot, 1);
      }
      useProgressionStore.getState().addExp(enemyStats.expReward);
      useProgressionStore.getState().addFriendshipExp(currentEnemyId, 15);
      // Phase 36: the active party yokai also gain exp from the victory.
      grantExpToActiveParty('battle');
      // Phase 34: battle win discovers + a chance to grow friendship (v2)
      useFriendshipStore.getState().markDiscovered(currentEnemyId);
      useFriendshipStore.getState().addFriendship(
        currentEnemyId,
        FRIENDSHIP_GAINS.battleWinMin +
          Math.floor(Math.random() * (FRIENDSHIP_GAINS.battleWinMax - FRIENDSHIP_GAINS.battleWinMin + 1)),
      );
      useDailyQuestStore.getState().recordTaskProgress('winBattle');

      // Phase 39: capture which active-party roles were fielded for this victory
      // (defeatBossWithYokaiRole quest objectives read these flags).
      const partyRoles = new Set<string>();
      useYokaiTeamStore.getState().team.activeParty.forEach((id) => {
        if (!id) return;
        const inst = useYokaiRosterStore.getState().getInstance(id);
        getYokaiDefinition(inst?.yokaiId ?? '')?.roles.forEach((r) => partyRoles.add(r));
      });
      partyRoles.forEach((role) => useFlagStore.getState().setFlag(`boss_${currentEnemyId}_defeated_with_${role}`));

      const dailyWinQuest = SEED_DAILY_QUESTS.find((quest) => quest.taskType === 'winBattle');
      const dailyWinProgress = dailyWinQuest
        ? useDailyQuestStore.getState().progressByQuestId[dailyWinQuest.id]
        : null;
      const boss = getBossEncounter(currentEnemyId);
      if (boss) {
        useQuestStore.getState().updateObjective(
          boss.completionQuestId,
          boss.completionObjectiveId,
          true
        );
        useQuestStore.getState().completeQuest(boss.completionQuestId);
        useWorldStore.getState().discoverArea(boss.unlockAreaId);
      } else {
        const objectiveReward = ENEMY_OBJECTIVE_REWARDS[currentEnemyId];
        if (objectiveReward) {
          useQuestStore.getState().updateObjective(
            objectiveReward.questId,
            objectiveReward.objectiveId,
            true
          );
        }
      }
      // Phase 39: re-evaluate yokai quests now that defeat/role flags are set.
      notifyYokaiQuestProgress();
      const victoryLog = appendLog(
        log,
        `${enemyName} was defeated! +${enemyStats.expReward} EXP`,
        ...(boss ? [`${boss.displayName} no longer blocks ${boss.unlockAreaId}.`] : [])
      );
      set((state) => ({
        ...nextVisualEvent(state.visualEventId, isSkill ? 'PlayerSkill' : 'PlayerAttack'),
        enemyHp: 0,
        battlePhase: 'Victory',
        bossPhase: nextBossPhase,
        rewardItemId: loot,
        rewardSummary: {
          enemyName,
          expGained: enemyStats.expReward,
          friendshipGained: 15,
          codexDiscovered,
          itemRewardId: loot,
          dailyWinProgress: dailyWinQuest && dailyWinProgress
            ? {
                currentCount: dailyWinProgress.currentCount,
                targetCount: dailyWinQuest.targetCount,
                completed: dailyWinProgress.currentCount >= dailyWinQuest.targetCount,
              }
            : null,
        },
        battleLog: victoryLog,
        defeatedEnemyIds: state.defeatedEnemyIds.includes(currentEnemyId)
          ? state.defeatedEnemyIds
          : [...state.defeatedEnemyIds, currentEnemyId],
      }));
      autoSave();
      return;
    }

    set({
      ...nextVisualEvent(visualEventId, isSkill ? 'PlayerSkill' : 'PlayerAttack'),
      enemyHp: newEnemyHp,
      bossPhase: nextBossPhase,
      battleLog: log,
      battlePhase: 'Resolving',
    });
    _scheduleEnemyTurnStart(enemyStats, enemyName);
  },

  isEnemyDefeated: (enemyId) => get().defeatedEnemyIds.includes(enemyId),
}));

function _scheduleEnemyTurnStart(
  enemyStats: (typeof SEED_ENEMIES)[string],
  enemyName: string
): void {
  setTimeout(() => {
    const { battlePhase } = useEncounterStore.getState();
    if (battlePhase !== 'Resolving') return;

    useEncounterStore.setState({ battlePhase: 'EnemyTurn' });
    _scheduleEnemyTurnResolution(enemyStats, enemyName);
  }, PLAYER_RESOLVE_DELAY_MS);
}

// Separated to avoid closure issues with setTimeout
function _scheduleEnemyTurnResolution(
  enemyStats: (typeof SEED_ENEMIES)[string],
  enemyName: string
): void {
  setTimeout(() => {
    const currentPhase = useEncounterStore.getState().battlePhase;
    if (currentPhase !== 'EnemyTurn') return;

    const { playerHp, playerDefending, bossPhase, battleLog, currentEnemyId } = useEncounterStore.getState();

    // Phase 38: boss weakening — lower its attack, optionally block its escalating special, raise party survival.
    const defMods = bossModifiersFor(currentEnemyId);
    const scaledDefense = useProgressionStore.getState().getPlayerStats().defense;
    const effectiveDefense = playerDefending ? scaledDefense * 2 : scaledDefense;
    const bossMultiplier = defMods?.specialBlocked ? 1 : getBossAttackMultiplier(bossPhase);
    const enemyAttack = defMods ? enemyStats.attack * (1 - defMods.attackReductionPct) : enemyStats.attack;
    const rawDamage = calcDamage(enemyAttack * bossMultiplier, effectiveDefense);
    const damage = defMods ? Math.max(1, Math.round(rawDamage * (1 - defMods.partySurvivalPct))) : rawDamage;
    const newPlayerHp = Math.max(0, playerHp - damage);

    const log = appendLog(
      battleLog,
      `${enemyName} attacks${bossPhase ? ` in ${getBossPhaseLabel(bossPhase)}` : ''}! You took ${damage} damage.${playerDefending ? ' (Reduced!)' : ''}`
    );

    if (newPlayerHp <= 0) {
      useEncounterStore.setState({
        ...nextVisualEvent(useEncounterStore.getState().visualEventId, 'EnemyAttack'),
        playerHp: 0,
        battlePhase: 'Defeat',
        playerDefending: false,
        battleLog: appendLog(log, 'You were defeated...'),
      });
    } else {
      useEncounterStore.setState({
        ...nextVisualEvent(useEncounterStore.getState().visualEventId, 'EnemyAttack'),
        playerHp: newPlayerHp,
        battlePhase: 'PlayerTurn',
        playerDefending: false,
        battleLog: log,
      });
    }
  }, ENEMY_RESOLVE_DELAY_MS);
}
