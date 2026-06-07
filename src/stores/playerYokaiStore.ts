import { create } from 'zustand';

// Lets the player "become" any yokai — the chosen yokai's model replaces the default avatar.
// Persisted to its own localStorage key (separate from the game save).
const KEY = 'lost-yokai-player-yokai-v1';

interface PlayerYokaiState {
  yokaiId: string | null;       // null = default starter avatar
  modelAssetId: string | null;  // the GLB model to render for the player (null = default)
  setPlayerYokai: (yokaiId: string, modelAssetId: string) => void;
  resetPlayerYokai: () => void;
}

function load(): { yokaiId: string | null; modelAssetId: string | null } {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (r && typeof r === 'object') return { yokaiId: r.yokaiId ?? null, modelAssetId: r.modelAssetId ?? null };
  } catch { /* ignore */ }
  return { yokaiId: null, modelAssetId: null };
}

export const usePlayerYokaiStore = create<PlayerYokaiState>((set) => ({
  ...load(),
  setPlayerYokai: (yokaiId, modelAssetId) => {
    try { localStorage.setItem(KEY, JSON.stringify({ yokaiId, modelAssetId })); } catch { /* ignore */ }
    set({ yokaiId, modelAssetId });
  },
  resetPlayerYokai: () => {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    set({ yokaiId: null, modelAssetId: null });
  },
}));
