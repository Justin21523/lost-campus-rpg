import { create } from 'zustand';

// Phase 98 — transient queue of evolution events for the toast UI (not saved).
export interface EvolutionEvent {
  instanceId: string;
  fromSpiritId: string;
  toSpiritId: string;
}

interface EvolutionState {
  queue: EvolutionEvent[];
  push: (e: EvolutionEvent) => void;
  dismiss: () => void;
  reset: () => void;
}

export const useSpiritEvolutionStore = create<EvolutionState>((set) => ({
  queue: [],
  push: (e) => set((s) => ({ queue: [...s.queue, e] })),
  dismiss: () => set((s) => ({ queue: s.queue.slice(1) })),
  reset: () => set({ queue: [] }),
}));
