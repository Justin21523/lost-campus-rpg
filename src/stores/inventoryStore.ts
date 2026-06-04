import { create } from 'zustand';
import { SEED_ITEMS } from '../data/items';

// [UPDATE] 改為 Record<string, number> 以支援物品堆疊
interface InventoryState {
  items: Record<string, number>; // itemId -> quantity
  setInventory: (items: Record<string, number>) => void;
  addItem: (id: string, quantity?: number) => void;
  removeItem: (id: string, quantity?: number) => void;
  useItem: (id: string) => boolean; // 回傳是否成功使用
  hasItem: (id: string) => boolean;
  getItemQuantity: (id: string) => number;
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  items: {},
  
  // [NEW] 用於 Save/Load 的批量設定
  setInventory: (items) => set({ items }),

  addItem: (id, quantity = 1) => set((state) => {
    const currentQty = state.items[id] || 0;
    return { items: { ...state.items, [id]: currentQty + quantity } };
  }),

  removeItem: (id, quantity = 1) => set((state) => {
    const currentQty = state.items[id] || 0;
    const newQty = Math.max(0, currentQty - quantity);
    const newItems = { ...state.items };
    if (newQty === 0) {
      delete newItems[id];
    } else {
      newItems[id] = newQty;
    }
    return { items: newItems };
  }),

  // [NEW] 消耗品使用邏輯
  useItem: (id) => {
    const item = SEED_ITEMS.find(i => i.id === id);
    if (!item || !item.consumable) return false;
    
    const qty = get().getItemQuantity(id);
    if (qty > 0) {
      get().removeItem(id, 1);
      return true;
    }
    return false;
  },

  hasItem: (id) => (get().items[id] || 0) > 0,
  getItemQuantity: (id) => get().items[id] || 0,
}));