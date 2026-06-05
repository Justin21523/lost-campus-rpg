import { create } from 'zustand';
import { Quest } from '../types/quest';
import { SEED_QUESTS } from '../data/quests';
import { useInventoryStore } from './inventoryStore';
import { useProgressionStore } from './progressionStore';
import { grantExpToActiveParty } from '../game/yokai/grantPartyExp';
import { applyQuestYokaiRewards } from '../game/quest/questRewards';

interface QuestState {
  quests: Record<string, Quest>;
  startQuest: (questId: string) => void;
  updateObjective: (questId: string, objectiveId: string, isCompleted: boolean) => void;
  completeQuest: (questId: string) => void;
  setQuestStatuses: (statuses: Partial<Record<string, Quest['status']>>) => void;
  setObjectiveStates: (data: Record<string, Record<string, boolean>>) => void;
  resetQuests: () => void;
  getActiveQuests: () => Quest[];
  getQuestById: (questId: string) => Quest | undefined;
  registerRuntimeQuest: (quest: Quest) => void;
  clearRuntimeQuests: () => void;
}

const createInitialQuests = () =>
  SEED_QUESTS.reduce((acc, q) => ({ ...acc, [q.id]: q }), {} as Record<string, Quest>);

export const useQuestStore = create<QuestState>((set, get) => ({
  // Initialize with seed data mapped by ID for O(1) lookup
  quests: createInitialQuests(),
  
  startQuest: (questId) => set((state) => {
    const quest = state.quests[questId];
    if (!quest || quest.status !== 'NotStarted') return state;
    return {
      quests: {
        ...state.quests,
        [questId]: { ...quest, status: 'InProgress' }
      }
    };
  }),

  updateObjective: (questId, objectiveId, isCompleted) => set((state) => {
    const quest = state.quests[questId];
    if (!quest) return state;
    
    const updatedObjectives = quest.objectives.map(obj =>
      obj.id === objectiveId ? { ...obj, isCompleted } : obj
    );

    return {
      quests: {
        ...state.quests,
        [questId]: { ...quest, objectives: updatedObjectives }
      }
    };
  }),

  completeQuest: (questId) => set((state) => {
    const quest = state.quests[questId];
    if (!quest || quest.status === 'Completed') return state;
    
    if (quest.rewards && quest.rewards.length > 0) {
      quest.rewards.forEach(itemId => {
        useInventoryStore.getState().addItem(itemId, 1);
      });
    }
    useProgressionStore.getState().addQuestExp(questId);
    // Phase 36: the active party shares quest exp.
    grantExpToActiveParty('quest');
    // Phase 39: apply yokai-flavoured rewards (exp/friendship/codex/area/weakness/flags).
    applyQuestYokaiRewards(quest.yokaiRewards);

    return {
      quests: {
        ...state.quests,
        [questId]: { ...quest, status: 'Completed' }
      }
    };
  }),

  setQuestStatuses: (statuses) => set((state) => {
    const quests = { ...state.quests };
    for (const [questId, status] of Object.entries(statuses)) {
      if (status && quests[questId]) {
        quests[questId] = { ...quests[questId], status };
      }
    }
    return { quests };
  }),

  setObjectiveStates: (data) => set((state) => {
    const quests = { ...state.quests };
    for (const [questId, objectives] of Object.entries(data)) {
      if (quests[questId]) {
        quests[questId] = {
          ...quests[questId],
          objectives: quests[questId].objectives.map((obj) => ({
            ...obj,
            isCompleted: objectives[obj.id] ?? obj.isCompleted,
          })),
        };
      }
    }
    return { quests };
  }),

  resetQuests: () => set({ quests: createInitialQuests() }),

  getActiveQuests: () => {
    const state = get();
    return Object.values(state.quests).filter(q => q.status === 'InProgress');
  },

  getQuestById: (questId) => get().quests[questId],

  registerRuntimeQuest: (quest) => set((s) => ({
    quests: { ...s.quests, [quest.id]: quest },
  })),

  clearRuntimeQuests: () => {
    const seedIds = new Set(SEED_QUESTS.map((q) => q.id));
    set((s) => ({
      quests: Object.fromEntries(
        Object.entries(s.quests).filter(([id]) => seedIds.has(id)),
      ),
    }));
  },
}));
