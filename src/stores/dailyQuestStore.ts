import { create } from 'zustand';
import { SEED_DAILY_QUESTS, DAILY_PICK_COUNT, getDailyQuestById, scaleDailyExp } from '../data/dailyQuests';
import type {
  DailyQuest,
  DailyQuestProgress,
  DailyQuestSaveState,
  DailyQuestTaskType,
} from '../types/dailyQuest';
import { useInventoryStore } from './inventoryStore';
import { useProgressionStore } from './progressionStore';

function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Deterministic per-day pick: a date-seeded shuffle so the slate is stable within a day
// but varies day to day. Same date → same selection (survives reloads without persistence).
function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function pickDailyIds(dateKey: string, count = DAILY_PICK_COUNT): string[] {
  let seed = hashString(dateKey) || 1;
  const rng = () => {
    // xorshift32
    seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
    return ((seed >>> 0) % 100000) / 100000;
  };
  const ids = SEED_DAILY_QUESTS.map((q) => q.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.slice(0, Math.min(count, ids.length));
}

function createEmptyProgress(ids: string[]): Record<string, DailyQuestProgress> {
  return Object.fromEntries(ids.map((id) => [id, { currentCount: 0, claimed: false }]));
}

function normalizeProgress(
  ids: string[],
  progressByQuestId: Record<string, DailyQuestProgress>,
): Record<string, DailyQuestProgress> {
  return Object.fromEntries(
    ids.map((id) => {
      const quest = getDailyQuestById(id);
      const saved = progressByQuestId[id];
      const savedCount =
        typeof saved?.currentCount === 'number' && Number.isFinite(saved.currentCount) ? saved.currentCount : 0;
      const target = quest?.targetCount ?? Number.MAX_SAFE_INTEGER;
      return [id, { currentCount: Math.min(target, Math.max(0, savedCount)), claimed: saved?.claimed ?? false }];
    }),
  );
}

interface DailyQuestState extends DailyQuestSaveState {
  activeDailyIds: string[];
  ensureDailyReset: () => void;
  recordTaskProgress: (taskType: DailyQuestTaskType, amount?: number) => void;
  claimReward: (questId: string) => boolean;
  getActiveDailyQuests: () => DailyQuest[];
  setDailyQuestData: (data: DailyQuestSaveState) => void;
  getSaveData: () => DailyQuestSaveState;
  reset: () => void;
}

export const useDailyQuestStore = create<DailyQuestState>((set, get) => {
  const initialDate = getLocalDateKey();
  const initialIds = pickDailyIds(initialDate);
  return {
    lastDailyResetDate: initialDate,
    activeDailyIds: initialIds,
    progressByQuestId: createEmptyProgress(initialIds),

    ensureDailyReset: () => {
      const today = getLocalDateKey();
      if (get().lastDailyResetDate === today && get().activeDailyIds.length > 0) return;
      const ids = pickDailyIds(today);
      set({ lastDailyResetDate: today, activeDailyIds: ids, progressByQuestId: createEmptyProgress(ids) });
    },

    recordTaskProgress: (taskType, amount = 1) => {
      if (amount <= 0) return;
      get().ensureDailyReset();

      set((state) => {
        const progressByQuestId = { ...state.progressByQuestId };
        for (const id of state.activeDailyIds) {
          const quest = getDailyQuestById(id);
          if (!quest || quest.taskType !== taskType) continue;
          const current = progressByQuestId[id] ?? { currentCount: 0, claimed: false };
          if (current.claimed) continue;
          progressByQuestId[id] = {
            ...current,
            currentCount: Math.min(quest.targetCount, current.currentCount + amount),
          };
        }
        return { progressByQuestId };
      });
    },

    claimReward: (questId) => {
      get().ensureDailyReset();
      const quest = getDailyQuestById(questId);
      const progress = get().progressByQuestId[questId];
      if (!quest || !get().activeDailyIds.includes(questId) || !progress || progress.claimed || progress.currentCount < quest.targetCount) {
        return false;
      }

      if (quest.reward.exp) {
        const level = useProgressionStore.getState().level;
        useProgressionStore.getState().addExp(scaleDailyExp(quest.reward.exp, level));
      }
      quest.reward.items?.forEach((item) => {
        useInventoryStore.getState().addItem(item.itemId, item.quantity);
      });
      quest.reward.friendship?.forEach((reward) => {
        useProgressionStore.getState().addFriendshipExp(reward.yokaiId, reward.amount);
      });

      set((state) => ({
        progressByQuestId: { ...state.progressByQuestId, [questId]: { ...progress, claimed: true } },
      }));
      return true;
    },

    getActiveDailyQuests: () =>
      get().activeDailyIds.map((id) => getDailyQuestById(id)).filter((q): q is DailyQuest => !!q),

    setDailyQuestData: (data) => {
      const today = getLocalDateKey();
      // A new day, or a legacy save without a slate → re-pick today's daily quests.
      if (data.lastDailyResetDate !== today || !data.activeDailyIds || data.activeDailyIds.length === 0) {
        const ids = pickDailyIds(today);
        set({ lastDailyResetDate: today, activeDailyIds: ids, progressByQuestId: createEmptyProgress(ids) });
        return;
      }
      set({
        lastDailyResetDate: data.lastDailyResetDate,
        activeDailyIds: data.activeDailyIds,
        progressByQuestId: normalizeProgress(data.activeDailyIds, data.progressByQuestId),
      });
    },

    getSaveData: () => {
      get().ensureDailyReset();
      const ids = get().activeDailyIds;
      return {
        lastDailyResetDate: get().lastDailyResetDate,
        activeDailyIds: ids,
        progressByQuestId: normalizeProgress(ids, get().progressByQuestId),
      };
    },

    reset: () => {
      const today = getLocalDateKey();
      const ids = pickDailyIds(today);
      set({ lastDailyResetDate: today, activeDailyIds: ids, progressByQuestId: createEmptyProgress(ids) });
    },
  };
});
