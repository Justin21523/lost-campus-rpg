import { create } from 'zustand';
import { BattlePhase, BattleAction, BattleState } from '../types/encounter';
import { SEED_ENEMIES } from '../data/enemies';
import { SEED_YOKAI } from '../data/yokai';
import { useCodexStore } from './codexStore';
import { useInventoryStore } from './inventoryStore';
import { autoSave } from '../game/save/autoSave';

const PLAYER_MAX_HP = 50;
const PLAYER_ATTACK = 10;
const PLAYER_DEFENSE = 4;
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
    set({
      isInEncounter: true,
      currentEnemyId: enemyId,
      battlePhase: 'PlayerTurn',
      playerHp: PLAYER_MAX_HP,
      playerMaxHp: PLAYER_MAX_HP,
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
    const rawAttack = isSkill ? PLAYER_ATTACK * 1.5 : PLAYER_ATTACK;
    const damage = calcDamage(rawAttack, enemyStats.defense);
    const actionLabel = isSkill ? 'Yokai Pulse' : 'Attack';
    const newEnemyHp = Math.max(0, enemyHp - damage);
    const log = appendLog(battleLog, `You used ${actionLabel}! Dealt ${damage} damage.`);

    if (newEnemyHp <= 0) {
      // Victory
      useCodexStore.getState().unlockYokai(currentEnemyId);
      const loot = enemyStats.lootItemId ?? null;
      if (loot) {
        useInventoryStore.getState().addItem(loot, 1);
      }
      const victoryLog = appendLog(log, `${enemyName} was defeated!`);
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

    const effectiveDefense = playerDefending ? PLAYER_DEFENSE * 2 : PLAYER_DEFENSE;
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
