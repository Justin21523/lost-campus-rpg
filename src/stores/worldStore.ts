import { create } from 'zustand';

interface WorldState {
  discoveredAreaIds: string[];
  discoverArea: (id: string) => void;
  isDiscovered: (id: string) => boolean;
  setDiscoveredAreaIds: (ids: string[]) => void;
  reset: () => void;
}

export const useWorldStore = create<WorldState>((set, get) => ({
  discoveredAreaIds: ['area_central_courtyard'],
  discoverArea: (id) =>
    set((state) =>
      state.discoveredAreaIds.includes(id)
        ? state
        : { discoveredAreaIds: [...state.discoveredAreaIds, id] }
    ),
  isDiscovered: (id) => get().discoveredAreaIds.includes(id),
  setDiscoveredAreaIds: (ids) => set({ discoveredAreaIds: [...new Set(ids)] }),
  reset: () => set({ discoveredAreaIds: ['area_central_courtyard'] }),
}));
