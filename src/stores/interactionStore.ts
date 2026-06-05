import { create } from 'zustand';

interface InteractionState {
  currentTargetId: string | null;
  targetType: 'npc' | 'door' | 'item' | 'encounter' | 'yokai' | 'gate' | 'explorationPoint' | 'restPoint' | null;
  actionLabel: string;
  setTarget: (id: string, type: 'npc' | 'door' | 'item' | 'encounter' | 'yokai' | 'gate' | 'explorationPoint' | 'restPoint', label: string) => void;
  clearTarget: (id: string) => void;
}

export const useInteractionStore = create<InteractionState>((set) => ({
  currentTargetId: null,
  targetType: null,
  actionLabel: '',
  setTarget: (id, type, label) => set({ currentTargetId: id, targetType: type, actionLabel: label }),
  clearTarget: (id) => set((state) => 
    state.currentTargetId === id ? { currentTargetId: null, targetType: null, actionLabel: '' } : {}
  ),
}));