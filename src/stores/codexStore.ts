import { create } from 'zustand';

interface CodexState {
  unlockedYokaiIds: string[];
  unlockYokai: (yokaiId: string) => void;
  setUnlockedYokaiIds: (yokaiIds: string[]) => void;
  isUnlocked: (yokaiId: string) => boolean;
  reset: () => void;
}

export const useCodexStore = create<CodexState>((set, get) => ({
  unlockedYokaiIds: [],
  unlockYokai: (yokaiId) => set((state) => {
    if (state.unlockedYokaiIds.includes(yokaiId)) return state;
    return { unlockedYokaiIds: [...state.unlockedYokaiIds, yokaiId] };
  }),
  setUnlockedYokaiIds: (yokaiIds) => set({ unlockedYokaiIds: [...new Set(yokaiIds)] }),
  isUnlocked: (yokaiId) => get().unlockedYokaiIds.includes(yokaiId),
  reset: () => set({ unlockedYokaiIds: [] }),
}));
