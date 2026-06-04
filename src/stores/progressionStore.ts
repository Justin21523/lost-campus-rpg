import { create } from 'zustand';
import type { PlayerStats, FriendshipLevel } from '../types/progression';

// ── Level curve ──────────────────────────────────────────────────────────────
// EXP required to go from level N to N+1 = N * 100
// Total EXP to reach level N = N*(N-1)/2 * 100
export function expToNextLevel(level: number): number {
  return level * 100;
}

// ── Stat scaling per level ────────────────────────────────────────────────────
export function computePlayerStats(level: number): PlayerStats {
  return {
    maxHp: 50 + (level - 1) * 5,
    attack: 10 + (level - 1),
    defense: 4 + Math.floor((level - 1) * 0.5),
  };
}

// ── Friendship thresholds ─────────────────────────────────────────────────────
export function getFriendshipLevel(exp: number): FriendshipLevel {
  if (exp >= 80) return 'Partner';
  if (exp >= 30) return 'Friend';
  if (exp >= 10) return 'Acquaintance';
  return 'Stranger';
}

// ── Quest EXP rewards ─────────────────────────────────────────────────────────
const QUEST_EXP: Record<string, number> = {
  quest_unlock_old_library: 150,
};

interface ProgressionState {
  level: number;
  exp: number;
  yokaiFriendship: Record<string, number>;
  pendingLevelUp: number | null; // new level value, null when not pending

  addExp: (amount: number) => void;
  addQuestExp: (questId: string) => void;
  addFriendshipExp: (yokaiId: string, amount: number) => void;
  getPlayerStats: () => PlayerStats;
  getFriendshipLevel: (yokaiId: string) => FriendshipLevel;
  dismissLevelUp: () => void;
  setProgressionData: (data: {
    level: number;
    exp: number;
    yokaiFriendship: Record<string, number>;
  }) => void;
  reset: () => void;
}

export const useProgressionStore = create<ProgressionState>((set, get) => ({
  level: 1,
  exp: 0,
  yokaiFriendship: {},
  pendingLevelUp: null,

  addExp: (amount) => {
    if (amount <= 0) return;
    let { level, exp } = get();
    exp += amount;

    let leveledUp = false;
    let newLevel = level;
    while (exp >= expToNextLevel(newLevel)) {
      exp -= expToNextLevel(newLevel);
      newLevel++;
      leveledUp = true;
    }

    set({
      level: newLevel,
      exp,
      pendingLevelUp: leveledUp ? newLevel : null,
    });
  },

  addQuestExp: (questId) => {
    const reward = QUEST_EXP[questId] ?? 0;
    if (reward > 0) get().addExp(reward);
  },

  addFriendshipExp: (yokaiId, amount) => {
    if (amount <= 0) return;
    set((state) => ({
      yokaiFriendship: {
        ...state.yokaiFriendship,
        [yokaiId]: (state.yokaiFriendship[yokaiId] ?? 0) + amount,
      },
    }));
  },

  getPlayerStats: () => computePlayerStats(get().level),

  getFriendshipLevel: (yokaiId) =>
    getFriendshipLevel(get().yokaiFriendship[yokaiId] ?? 0),

  dismissLevelUp: () => set({ pendingLevelUp: null }),

  setProgressionData: ({ level, exp, yokaiFriendship }) =>
    set({ level, exp, yokaiFriendship, pendingLevelUp: null }),

  reset: () =>
    set({ level: 1, exp: 0, yokaiFriendship: {}, pendingLevelUp: null }),
}));
