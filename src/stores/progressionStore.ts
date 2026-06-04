import { create } from 'zustand';
import type {
  ExperienceReward,
  FriendshipLevel,
  LevelCurve,
  PlayerStats,
  YokaiStats,
} from '../types/progression';

// ── Level curve ──────────────────────────────────────────────────────────────
// EXP required to go from level N to N+1 = N * 100
// Total EXP to reach level N = N*(N-1)/2 * 100
export const LEVEL_CURVE: LevelCurve = {
  baseExpToNextLevel: 100,
  expPerLevelMultiplier: 1,
  baseMaxHp: 50,
  maxHpPerLevel: 5,
  baseAttack: 10,
  attackPerLevel: 1,
  baseDefense: 4,
  defensePerTwoLevels: 1,
};

export function expToNextLevel(level: number): number {
  return Math.max(
    LEVEL_CURVE.baseExpToNextLevel,
    level * LEVEL_CURVE.baseExpToNextLevel * LEVEL_CURVE.expPerLevelMultiplier
  );
}

// ── Stat scaling per level ────────────────────────────────────────────────────
export function computePlayerStats(level: number): PlayerStats {
  const levelOffset = Math.max(0, level - 1);
  return {
    maxHp: LEVEL_CURVE.baseMaxHp + levelOffset * LEVEL_CURVE.maxHpPerLevel,
    attack: LEVEL_CURVE.baseAttack + levelOffset * LEVEL_CURVE.attackPerLevel,
    defense:
      LEVEL_CURVE.baseDefense +
      Math.floor(levelOffset / 2) * LEVEL_CURVE.defensePerTwoLevels,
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
export const QUEST_EXP_REWARDS: ExperienceReward[] = [
  { sourceId: 'quest_unlock_old_library', sourceType: 'quest', amount: 150 },
  { sourceId: 'quest_clear_old_library_warden', sourceType: 'quest', amount: 200 },
  { sourceId: 'quest_school_badge_return', sourceType: 'quest', amount: 60 },
  { sourceId: 'quest_shrine_offering_walk', sourceType: 'quest', amount: 80 },
  { sourceId: 'quest_shopping_snack_run', sourceType: 'quest', amount: 100 },
  { sourceId: 'quest_forest_edge_survey', sourceType: 'quest', amount: 120 },
  { sourceId: 'quest_storage_key_errand', sourceType: 'quest', amount: 90 },
  { sourceId: 'quest_forest_stump_challenge', sourceType: 'quest', amount: 150 },
];

const QUEST_EXP: Record<string, number> = Object.fromEntries(
  QUEST_EXP_REWARDS.map((reward) => [reward.sourceId, reward.amount])
);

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
  getYokaiStats: (yokaiId: string) => YokaiStats;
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
    const { level, exp } = get();
    let nextExp = exp + amount;

    let leveledUp = false;
    let newLevel = level;
    while (nextExp >= expToNextLevel(newLevel)) {
      nextExp -= expToNextLevel(newLevel);
      newLevel++;
      leveledUp = true;
    }

    set({
      level: newLevel,
      exp: nextExp,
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

  getYokaiStats: (yokaiId) => {
    const friendshipExp = get().yokaiFriendship[yokaiId] ?? 0;
    return {
      yokaiId,
      friendshipExp,
      friendshipLevel: getFriendshipLevel(friendshipExp),
      partnerExp: friendshipExp,
    };
  },

  dismissLevelUp: () => set({ pendingLevelUp: null }),

  setProgressionData: ({ level, exp, yokaiFriendship }) =>
    set({ level, exp, yokaiFriendship, pendingLevelUp: null }),

  reset: () =>
    set({ level: 1, exp: 0, yokaiFriendship: {}, pendingLevelUp: null }),
}));
