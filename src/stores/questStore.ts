import { create } from 'zustand';
import { Quest } from '../types/quest';
import { SEED_QUESTS } from '../data/quests';

interface QuestState {
  quests: Record<string, Quest>;
  startQuest: (questId: string) => void;
  updateObjective: (questId: string, objectiveId: string, isCompleted: boolean) => void;
  completeQuest: (questId: string) => void;
  getActiveQuests: () => Quest[];
  getQuestById: (questId: string) => Quest | undefined;
}

export const useQuestStore = create<QuestState>((set, get) => ({
  // Initialize with seed data mapped by ID for O(1) lookup
  quests: SEED_QUESTS.reduce((acc, q) => ({ ...acc, [q.id]: q }), {} as Record<string, Quest>),
  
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
    if (!quest) return state;
    
    // TODO: Phase 4+ can trigger reward distribution here via InventoryStore
    return {
      quests: {
        ...state.quests,
        [questId]: { ...quest, status: 'Completed' }
      }
    };
  }),

  getActiveQuests: () => {
    const state = get();
    return Object.values(state.quests).filter(q => q.status === 'InProgress');
  },

  getQuestById: (questId) => get().quests[questId],
}));