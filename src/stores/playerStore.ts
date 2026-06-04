import { create } from 'zustand';

export interface PlayerState {
  position: { x: number; y: number; z: number } | null;
  currentAreaId: string;
  setPosition: (pos: { x: number; y: number; z: number }) => void;
  setCurrentAreaId: (id: string) => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  position: null,
  currentAreaId: 'area_central_courtyard',
  setPosition: (pos) => set({ position: pos }),
  setCurrentAreaId: (id) => set({ currentAreaId: id }),
}));