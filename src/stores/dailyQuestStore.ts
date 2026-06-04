import { create } from 'zustand';
import { SEED_DAILY_QUESTS } from '../data/dailyQuests';
import type {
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

function createEmptyProgress(): Record<string, DailyQuestProgress> {
  return Object.fromEntries(
    SEED_DAILY_QUESTS.map((quest) => [quest.id, { currentCount: 0, claimed: false }])
  );
}

function normalizeProgress(
  progressByQuestId: Record<string, DailyQuestProgress>
): Record<string, DailyQuestProgress> {
  return Object.fromEntries(
    SEED_DAILY_QUESTS.map((quest) => {
      const saved = progressByQuestId[quest.id];
      const savedCount =
        typeof saved?.currentCount === 'number' && Number.isFinite(saved.currentCount)
          ? saved.currentCount
          : 0;
      return [
        quest.id,
        {
          currentCount: Math.min(
            quest.targetCount,
            Math.max(0, savedCount)
          ),
          claimed: saved?.claimed ?? false,
        },
      ];
    })
  );
}

interface DailyQuestState extends DailyQuestSaveState {
  ensureDailyReset: () => void;
  recordTaskProgress: (taskType: DailyQuestTaskType, amount?: number) => void;
  claimReward: (questId: string) => boolean;
  setDailyQuestData: (data: DailyQuestSaveState) => void;
  getSaveData: () => DailyQuestSaveState;
  reset: () => void;
}

export const useDailyQuestStore = create<DailyQuestState>((set, get) => ({
  lastDailyResetDate: getLocalDateKey(),
  progressByQuestId: createEmptyProgress(),

  ensureDailyReset: () => {
    const today = getLocalDateKey();
    if (get().lastDailyResetDate === today) return;

    set({
      lastDailyResetDate: today,
      progressByQuestId: createEmptyProgress(),
    });
  },

  recordTaskProgress: (taskType, amount = 1) => {
    if (amount <= 0) return;
    get().ensureDailyReset();

    set((state) => {
      const progressByQuestId = { ...state.progressByQuestId };

      for (const quest of SEED_DAILY_QUESTS) {
        if (quest.taskType !== taskType) continue;

        const current = progressByQuestId[quest.id] ?? {
          currentCount: 0,
          claimed: false,
        };
        if (current.claimed) continue;

        progressByQuestId[quest.id] = {
          ...current,
          currentCount: Math.min(quest.targetCount, current.currentCount + amount),
        };
      }

      return { progressByQuestId };
    });
  },

  claimReward: (questId) => {
    get().ensureDailyReset();

    const quest = SEED_DAILY_QUESTS.find((entry) => entry.id === questId);
    const progress = get().progressByQuestId[questId];
    if (!quest || !progress || progress.claimed || progress.currentCount < quest.targetCount) {
      return false;
    }

    if (quest.reward.exp) {
      useProgressionStore.getState().addExp(quest.reward.exp);
    }

    quest.reward.items?.forEach((item) => {
      useInventoryStore.getState().addItem(item.itemId, item.quantity);
    });

    quest.reward.friendship?.forEach((reward) => {
      useProgressionStore
        .getState()
        .addFriendshipExp(reward.yokaiId, reward.amount);
    });

    set((state) => ({
      progressByQuestId: {
        ...state.progressByQuestId,
        [questId]: { ...progress, claimed: true },
      },
    }));

    return true;
  },

  setDailyQuestData: (data) => {
    const today = getLocalDateKey();
    if (data.lastDailyResetDate !== today) {
      set({
        lastDailyResetDate: today,
        progressByQuestId: createEmptyProgress(),
      });
      return;
    }

    set({
      lastDailyResetDate: data.lastDailyResetDate,
      progressByQuestId: normalizeProgress(data.progressByQuestId),
    });
  },

  getSaveData: () => {
    get().ensureDailyReset();
    return {
      lastDailyResetDate: get().lastDailyResetDate,
      progressByQuestId: normalizeProgress(get().progressByQuestId),
    };
  },

  reset: () =>
    set({
      lastDailyResetDate: getLocalDateKey(),
      progressByQuestId: createEmptyProgress(),
    }),
}));
