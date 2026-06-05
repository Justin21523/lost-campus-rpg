import { create } from 'zustand';
import { SEED_ITEMS } from '../data/items';
import { notifyYokaiQuestProgress } from '../game/quest/yokaiQuestTracker';

// [UPDATE] 改為 Record<string, number> 以支援物品堆疊
interface InventoryState {
  items: Record<string, number>; // itemId -> quantity
  pickedUpItems: string[];
  setInventory: (items: Record<string, number>) => void;
  setPickedUpItems: (itemIds: string[]) => void;
  addItem: (id: string, quantity?: number) => void;
  markPickedUp: (id: string) => void;
  removeItem: (id: string, quantity?: number) => void;
  useItem: (id: string) => boolean; // 回傳是否成功使用
  hasItem: (id: string) => boolean;
  isPickedUp: (id: string) => boolean;
  getItemQuantity: (id: string) => number;
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  items: {},
  pickedUpItems: [],
  
  // [NEW] 用於 Save/Load 的批量設定
  setInventory: (items) => set({ items }),
  setPickedUpItems: (itemIds) => set({ pickedUpItems: [...new Set(itemIds)] }),

  addItem: (id, quantity = 1) => {
    set((state) => {
      const currentQty = state.items[id] || 0;
      return { items: { ...state.items, [id]: currentQty + quantity } };
    });
    // Phase 39: collecting food can satisfy collectFoodForYokai objectives.
    notifyYokaiQuestProgress();
  },

  markPickedUp: (id) => set((state) => (
    state.pickedUpItems.includes(id)
      ? state
      : { pickedUpItems: [...state.pickedUpItems, id] }
  )),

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
  isPickedUp: (id) => get().pickedUpItems.includes(id),
  getItemQuantity: (id) => get().items[id] || 0,
}));
