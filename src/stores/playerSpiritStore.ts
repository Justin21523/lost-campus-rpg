import { create } from 'zustand';
import { SPIRIT_DEFINITIONS } from '../data/spiritDefinitions';
import { getSpiritModelProfile } from '../data/spiritModelProfiles';
import { MODEL_ASSETS } from '../data/spiritModelAssets';

// Lets the player "become" any spirit — the chosen spirit's model replaces the default avatar.
// Persisted to its own localStorage key (separate from the game save).
const KEY = 'lost-spirit-player-spirit-v1';

// The playable roster = every spirit whose model resolves (same list the Spirit Picker shows).
function playableRoster(): { id: string; modelAssetId: string }[] {
  return SPIRIT_DEFINITIONS
    .map((d) => ({ id: d.id, modelAssetId: getSpiritModelProfile(d.modelProfileId)?.modelAssetId ?? '' }))
    .filter((y) => y.modelAssetId && MODEL_ASSETS[y.modelAssetId]);
}

interface PlayerSpiritState {
  spiritId: string | null;       // null = default starter avatar
  modelAssetId: string | null;  // the GLB model to render for the player (null = default)
  setPlayerSpirit: (spiritId: string, modelAssetId: string) => void;
  cyclePlayerSpirit: () => void; // Phase 8a — advance to the next playable spirit (re-themed transform key)
  resetPlayerSpirit: () => void;
}

function load(): { spiritId: string | null; modelAssetId: string | null } {
  try {
    const r = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (r && typeof r === 'object') return { spiritId: r.spiritId ?? null, modelAssetId: r.modelAssetId ?? null };
  } catch { /* ignore */ }
  return { spiritId: null, modelAssetId: null };
}

export const usePlayerSpiritStore = create<PlayerSpiritState>((set, get) => ({
  ...load(),
  setPlayerSpirit: (spiritId, modelAssetId) => {
    try { localStorage.setItem(KEY, JSON.stringify({ spiritId, modelAssetId })); } catch { /* ignore */ }
    set({ spiritId, modelAssetId });
  },
  cyclePlayerSpirit: () => {
    const roster = playableRoster();
    if (roster.length === 0) return;
    const i = roster.findIndex((y) => y.id === get().spiritId);
    const next = roster[(i + 1) % roster.length]; // i === -1 (default avatar) → first roster entry
    try { localStorage.setItem(KEY, JSON.stringify({ spiritId: next.id, modelAssetId: next.modelAssetId })); } catch { /* ignore */ }
    set({ spiritId: next.id, modelAssetId: next.modelAssetId });
  },
  resetPlayerSpirit: () => {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    set({ spiritId: null, modelAssetId: null });
  },
}));
