import { create } from 'zustand';

export type InteractionTargetType = 'npc' | 'door' | 'item' | 'encounter' | 'yokai' | 'gate' | 'explorationPoint' | 'restPoint' | 'editorTrigger' | 'questBoard';

interface InteractionState {
  currentTargetId: string | null;
  targetType: InteractionTargetType | null;
  actionLabel: string;
  setTarget: (id: string, type: InteractionTargetType, label: string) => void;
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