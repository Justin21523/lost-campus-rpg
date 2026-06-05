import { create } from 'zustand';
import type { YokaiLevelUpResult } from '../types/yokaiProgression';

// Phase 36 — transient queue of level-up events for the toast UI (not saved).
interface LevelUpState {
  queue: YokaiLevelUpResult[];
  push: (result: YokaiLevelUpResult) => void;
  dismiss: () => void;       // remove the front (currently shown) toast
  reset: () => void;
}

export const useYokaiLevelUpStore = create<LevelUpState>((set) => ({
  queue: [],
  push: (result) => set((s) => ({ queue: [...s.queue, result] })),
  dismiss: () => set((s) => ({ queue: s.queue.slice(1) })),
  reset: () => set({ queue: [] }),
}));
