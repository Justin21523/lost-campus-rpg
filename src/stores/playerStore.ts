import { create } from 'zustand';

export interface PlayerState {
  position: { x: number; y: number; z: number } | null;
  currentAreaId: string;
  spawnRequest: { x: number; y: number; z: number } | null;
  setPosition: (pos: { x: number; y: number; z: number }) => void;
  setCurrentAreaId: (id: string) => void;
  requestSpawn: (pos: { x: number; y: number; z: number }) => void;
  clearSpawnRequest: () => void;
  travelToArea: (areaId: string, spawnPoint: { x: number; y: number; z: number }) => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  position: null,
  currentAreaId: 'area_central_courtyard',
  spawnRequest: null,
  setPosition: (pos) => set({ position: pos }),
  setCurrentAreaId: (id) => set({ currentAreaId: id }),
  requestSpawn: (pos) => set({ spawnRequest: pos }),
  clearSpawnRequest: () => set({ spawnRequest: null }),
  travelToArea: (areaId, spawnPoint) =>
    set({ currentAreaId: areaId, spawnRequest: spawnPoint }),
}));
