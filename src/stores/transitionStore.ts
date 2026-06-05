import { create } from 'zustand';

interface TransitionState {
  isTransitioning: boolean;
  trigger: () => void;
}

export const useTransitionStore = create<TransitionState>((set) => ({
  isTransitioning: false,
  trigger: () => {
    set({ isTransitioning: true });
    setTimeout(() => set({ isTransitioning: false }), 320);
  },
}));
