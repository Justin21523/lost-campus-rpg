import { create } from 'zustand';
import { YOKAI_DEFINITIONS } from '../data/yokaiDefinitions';
import { getYokaiModelProfile } from '../data/yokaiModelProfiles';
import { MODEL_ASSETS } from '../data/yokaiModelAssets';

// Lets the player "become" any yokai — the chosen yokai's model replaces the default avatar.
// Persisted to its own localStorage key (separate from the game save).
const KEY = 'lost-yokai-player-yokai-v1';

// The playable roster = every yokai whose model resolves (same list the Yokai Picker shows).
function playableRoster(): { id: string; modelAssetId: string }[] {
  return YOKAI_DEFINITIONS
    .map((d) => ({ id: d.id, modelAssetId: getYokaiModelProfile(d.modelProfileId)?.modelAssetId ?? '' }))
    .filter((y) => y.modelAssetId && MODEL_ASSETS[y.modelAssetId]);
}

interface PlayerYokaiState {
  yokaiId: string | null;       // null = default starter avatar
  modelAssetId: string | null;  // the GLB model to render for the player (null = default)
  setPlayerYokai: (yokaiId: string, modelAssetId: string) => void;
  cyclePlayerYokai: () => void; // Phase 8a — advance to the next playable yokai (re-themed transform key)
  resetPlayerYokai: () => void;
}

function load(): { yokaiId: string | null; modelAssetId: string | null } {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (r && typeof r === 'object') return { yokaiId: r.yokaiId ?? null, modelAssetId: r.modelAssetId ?? null };
  } catch { /* ignore */ }
  return { yokaiId: null, modelAssetId: null };
}

export const usePlayerYokaiStore = create<PlayerYokaiState>((set, get) => ({
  ...load(),
  setPlayerYokai: (yokaiId, modelAssetId) => {
    try { localStorage.setItem(KEY, JSON.stringify({ yokaiId, modelAssetId })); } catch { /* ignore */ }
    set({ yokaiId, modelAssetId });
  },
  cyclePlayerYokai: () => {
    const roster = playableRoster();
    if (roster.length === 0) return;
    const i = roster.findIndex((y) => y.id === get().yokaiId);
    const next = roster[(i + 1) % roster.length]; // i === -1 (default avatar) → first roster entry
    try { localStorage.setItem(KEY, JSON.stringify({ yokaiId: next.id, modelAssetId: next.modelAssetId })); } catch { /* ignore */ }
    set({ yokaiId: next.id, modelAssetId: next.modelAssetId });
  },
  resetPlayerYokai: () => {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    set({ yokaiId: null, modelAssetId: null });
  },
}));
