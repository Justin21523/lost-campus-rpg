import { create } from 'zustand';
import { usePlayerStore } from './playerStore';
import { useInventoryStore } from './inventoryStore';
import { useQuestStore } from './questStore';
import { useCodexStore } from './codexStore';
import { SaveData } from '../types/save';

const SAVE_KEY = 'lost_yokai_save_v1';

interface SaveState {
  lastSaved: string | null;
  saveGame: () => void;
  loadGame: () => boolean;
  resetGame: () => void;
}

export const useSaveStore = create<SaveState>((set) => ({
  lastSaved: null,
  saveGame: () => {
    const saveData: SaveData = {
      playerName: 'Researcher',
      currentAreaId: usePlayerStore.getState().currentAreaId,
      playerPosition: usePlayerStore.getState().position || { x: 0, y: 2, z: 0 },
      inventory: useInventoryStore.getState().items,
      questProgress: Object.fromEntries(
        Object.values(useQuestStore.getState().quests).map(q => [q.id, q.status])
      ),
      codexProgress: useCodexStore.getState().unlockedYokaiIds,
      lastSavedAt: new Date().toISOString(),
    };
    
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
      set({ lastSaved: saveData.lastSavedAt });
      console.log('[SaveStore] Game saved successfully.');
    } catch (e) {
      console.error('[SaveStore] Failed to save game:', e);
    }
  },
  loadGame: () => {
    try {
      const saved = localStorage.getItem(SAVE_KEY);
      if (!saved) {
        console.log('[SaveStore] No save data found.');
        return false;
      }

      const data: SaveData = JSON.parse(saved);
      
      // Restore Player
      usePlayerStore.getState().setCurrentAreaId(data.currentAreaId);
      usePlayerStore.getState().setPosition(data.playerPosition);
      
      useInventoryStore.getState().setInventory(data.inventory);
      
      // Restore Inventory
      // Note: We directly set the arrays to avoid duplicate accumulation
      (useInventoryStore.getState() as any).items = data.inventory;
      (useInventoryStore.getState() as any).pickedUpItems = data.inventory; 
      
      // Restore Quests
      const questState = useQuestStore.getState();
      const updatedQuests = { ...questState.quests };
      for (const [qId, status] of Object.entries(data.questProgress)) {
        if (updatedQuests[qId]) {
          updatedQuests[qId] = { ...updatedQuests[qId], status: status as any };
        }
      }
      (useQuestStore.getState() as any).quests = updatedQuests;

      // Restore Codex
      (useCodexStore.getState() as any).unlockedYokaiIds = data.codexProgress;

      set({ lastSaved: data.lastSavedAt });
      console.log('[SaveStore] Game loaded successfully.');
      return true;
      } catch (e) {
      console.error('[SaveStore] Failed to load game:', e);
      return false;
    }
  },
  resetGame: () => {
    localStorage.removeItem(SAVE_KEY);
    usePlayerStore.getState().setPosition({ x: 0, y: 2, z: 0 });
    useInventoryStore.getState().items = [];
    (useInventoryStore.getState() as any).pickedUpItems = [];
    useQuestStore.getState().quests = Object.fromEntries(
      Object.values(useQuestStore.getState().quests).map(q => [q.id, { ...q, status: 'NotStarted' as const }])
    ) as any;
    useCodexStore.getState().reset();
    set({ lastSaved: null });
    console.log('[SaveStore] Game reset.');
  }
}));