import { create } from 'zustand';
import { BattlePhase, BattleAction, BattleState } from '../types/encounter';
import { SEED_ENEMIES } from '../data/enemies';
import { SEED_YOKAI } from '../data/yokai';
import { useCodexStore } from './codexStore';
import { useInventoryStore } from './inventoryStore';
import { useProgressionStore } from './progressionStore';
import { autoSave } from '../game/save/autoSave';

const PLAYER_MAX_HP = 50; // base HP used for EMPTY_BATTLE reset state
const MAX_LOG_LINES = 6;

function calcDamage(attack: number, defense: number): number {
  const variance = Math.floor(Math.random() * 5) - 2; // -2 to +2
  return Math.max(1, Math.floor(attack - defense / 2 + variance));
}

function appendLog(current: string[], ...lines: string[]): string[] {
  return [...current, ...lines].slice(-MAX_LOG_LINES);
}

const EMPTY_BATTLE: BattleState = {
  playerHp: PLAYER_MAX_HP,
  playerMaxHp: PLAYER_MAX_HP,
  playerDefending: false,
  enemyHp: 0,
  enemyMaxHp: 0,
  battleLog: [],
  rewardItemId: null,
};

interface EncounterState extends BattleState {
  isInEncounter: boolean;
  currentEnemyId: string | null;
  battlePhase: BattlePhase;
  startEncounter: (enemyId: string) => void;
  endEncounter: () => void;
  performPlayerAction: (action: BattleAction) => void;
}

export const useEncounterStore = create<EncounterState>((set, get) => ({
  isInEncounter: false,
  currentEnemyId: null,
  battlePhase: 'None',
  ...EMPTY_BATTLE,

  startEncounter: (enemyId) => {
    const stats = SEED_ENEMIES[enemyId];
    if (!stats) {
      console.warn(`[EncounterStore] No stats for enemy: ${enemyId}`);
      return;
    }
    const name =
      SEED_YOKAI.find((y) => y.id === enemyId)?.officialEnglishName ?? enemyId;
    const playerStats = useProgressionStore.getState().getPlayerStats();
    set({
      isInEncounter: true,
      currentEnemyId: enemyId,
      battlePhase: 'PlayerTurn',
      playerHp: playerStats.maxHp,
      playerMaxHp: playerStats.maxHp,
      playerDefending: false,
      enemyHp: stats.maxHp,
      enemyMaxHp: stats.maxHp,
      battleLog: [`A wild ${name} appeared!`],
      rewardItemId: null,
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
      enemyHp,
      battleLog,
    } = get();

    if (battlePhase !== 'PlayerTurn' || !currentEnemyId) return;

    const enemyStats = SEED_ENEMIES[currentEnemyId];
    const enemyName =
      SEED_YOKAI.find((y) => y.id === currentEnemyId)?.officialEnglishName ?? currentEnemyId;

    // ── Run ──
    if (action === 'Run') {
      set({ battlePhase: 'Fled', battleLog: appendLog(battleLog, 'You fled from battle!') });
      return;
    }

    // ── Defend ──
    if (action === 'Defend') {
      set({
        playerDefending: true,
        battlePhase: 'EnemyTurn',
        battleLog: appendLog(battleLog, 'You brace for the attack! (Defense ×2 this turn)'),
      });
      _scheduleEnemyTurn(enemyStats, enemyName);
      return;
    }

    // ── Attack / Skill ──
    const isSkill = action === 'Skill';
    const scaledAttack = useProgressionStore.getState().getPlayerStats().attack;
    const rawAttack = isSkill ? scaledAttack * 1.5 : scaledAttack;
    const damage = calcDamage(rawAttack, enemyStats.defense);
    const actionLabel = isSkill ? 'Yokai Pulse' : 'Attack';
    const newEnemyHp = Math.max(0, enemyHp - damage);
    const log = appendLog(battleLog, `You used ${actionLabel}! Dealt ${damage} damage.`);

    if (newEnemyHp <= 0) {
      // Victory — unlock codex, grant loot, award EXP + friendship
      useCodexStore.getState().unlockYokai(currentEnemyId);
      const loot = enemyStats.lootItemId ?? null;
      if (loot) {
        useInventoryStore.getState().addItem(loot, 1);
      }
      useProgressionStore.getState().addExp(enemyStats.expReward);
      useProgressionStore.getState().addFriendshipExp(currentEnemyId, 15);
      const victoryLog = appendLog(log, `${enemyName} was defeated! +${enemyStats.expReward} EXP`);
      set({
        enemyHp: 0,
        battlePhase: 'Victory',
        rewardItemId: loot,
        battleLog: victoryLog,
      });
      autoSave();
      return;
    }

    set({ enemyHp: newEnemyHp, battleLog: log, battlePhase: 'EnemyTurn' });
    _scheduleEnemyTurn(enemyStats, enemyName);
  },
}));

// Separated to avoid closure issues with setTimeout
function _scheduleEnemyTurn(
  enemyStats: (typeof SEED_ENEMIES)[string],
  enemyName: string
): void {
  setTimeout(() => {
    const { playerHp, playerDefending, battleLog } = useEncounterStore.getState();

    const scaledDefense = useProgressionStore.getState().getPlayerStats().defense;
    const effectiveDefense = playerDefending ? scaledDefense * 2 : scaledDefense;
    const damage = calcDamage(enemyStats.attack, effectiveDefense);
    const newPlayerHp = Math.max(0, playerHp - damage);

    const log = appendLog(
      battleLog,
      `${enemyName} attacks! You took ${damage} damage.${playerDefending ? ' (Reduced!)' : ''}`
    );

    if (newPlayerHp <= 0) {
      useEncounterStore.setState({
        playerHp: 0,
        battlePhase: 'Defeat',
        playerDefending: false,
        battleLog: appendLog(log, 'You were defeated...'),
      });
    } else {
      useEncounterStore.setState({
        playerHp: newPlayerHp,
        battlePhase: 'PlayerTurn',
        playerDefending: false,
        battleLog: log,
      });
    }
  }, 1000);
}
