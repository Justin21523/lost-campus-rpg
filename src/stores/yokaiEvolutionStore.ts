import { create } from 'zustand';

// Phase 98 — transient queue of evolution events for the toast UI (not saved).
export interface EvolutionEvent {
  instanceId: string;
  fromYokaiId: string;
  toYokaiId: string;
}

interface EvolutionState {
  queue: EvolutionEvent[];
  push: (e: EvolutionEvent) => void;
  dismiss: () => void;
  reset: () => void;
}

export const useYokaiEvolutionStore = create<EvolutionState>((set) => ({
  queue: [],
  push: (e) => set((s) => ({ queue: [...s.queue, e] })),
  dismiss: () => set((s) => ({ queue: s.queue.slice(1) })),
  reset: () => set({ queue: [] }),
}));
