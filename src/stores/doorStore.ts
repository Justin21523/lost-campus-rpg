import { create } from 'zustand';

interface DoorState {
  unlockedDoorIds: string[];
  unlockDoor: (doorId: string) => void;
  isUnlocked: (doorId: string) => boolean;
  setUnlockedDoorIds: (doorIds: string[]) => void;
  reset: () => void;
}

export const useDoorStore = create<DoorState>((set, get) => ({
  unlockedDoorIds: [],
  unlockDoor: (doorId) => set((state) => {
    if (state.unlockedDoorIds.includes(doorId)) return state;
    return { unlockedDoorIds: [...state.unlockedDoorIds, doorId] };
  }),
  isUnlocked: (doorId) => get().unlockedDoorIds.includes(doorId),
  setUnlockedDoorIds: (doorIds) => set({ unlockedDoorIds: [...new Set(doorIds)] }),
  reset: () => set({ unlockedDoorIds: [] }),
}));
