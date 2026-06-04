import { create } from 'zustand';

interface InventoryState {
  items: string[];
  pickedUpItems: string[]; // 用於從 3D 場景中隱藏已拾取物品
  addItem: (id: string) => void;
  hasItem: (id: string) => boolean;
  isPickedUp: (id: string) => boolean;
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  items: [],
  pickedUpItems: [],
  addItem: (id) => set((state) => ({ 
    items: [...new Set([...state.items, id])],
    pickedUpItems: [...new Set([...state.pickedUpItems, id])]
  })),
  hasItem: (id) => get().items.includes(id),
  isPickedUp: (id) => get().pickedUpItems.includes(id),
}));