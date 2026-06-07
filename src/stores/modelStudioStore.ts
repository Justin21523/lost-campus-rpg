import { create } from 'zustand';
import { MODEL_ASSETS, type ModelAsset, type Vec3 } from '../data/yokaiModelAssets';

// Phase 46 — the Model Studio lets a dev fully tune each GLB's transform
// (scale / position xyz / rotation xyz) and a custom animation-name → clip-index
// map. Tuned values live in their own localStorage key (NOT the game save) and
// are merged over the base MODEL_ASSETS.

const STORAGE_KEY = 'lost-yokai-model-studio-v2';

export interface ModelAssetOverride {
  scale?: number;
  position?: Vec3;
  rotation?: Vec3;
  clips?: Record<string, number>;
}

function loadOverrides(): Record<string, ModelAssetOverride> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const out: Record<string, ModelAssetOverride> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (v && typeof v === 'object') out[k] = v as ModelAssetOverride;
    }
    return out;
  } catch {
    return {};
  }
}

interface ModelStudioState {
  overrides: Record<string, ModelAssetOverride>;
  setTransform: (assetId: string, patch: Pick<ModelAssetOverride, 'scale' | 'position' | 'rotation'>) => void;
  setClip: (assetId: string, name: string, index: number) => void;
  removeClip: (assetId: string, name: string) => void;
  resetOverride: (assetId: string) => void;
  resetAll: () => void;
}

export const useModelStudioStore = create<ModelStudioState>((set) => ({
  overrides: loadOverrides(),

  setTransform: (assetId, patch) =>
    set((s) => ({ overrides: { ...s.overrides, [assetId]: { ...s.overrides[assetId], ...patch } } })),

  setClip: (assetId, name, index) =>
    set((s) => {
      const prev = s.overrides[assetId] ?? {};
      const baseClips = MODEL_ASSETS[assetId]?.clips ?? {};
      const clips = { ...baseClips, ...prev.clips, [name]: index };
      return { overrides: { ...s.overrides, [assetId]: { ...prev, clips } } };
    }),

  removeClip: (assetId, name) =>
    set((s) => {
      const prev = s.overrides[assetId] ?? {};
      const baseClips = MODEL_ASSETS[assetId]?.clips ?? {};
      const clips = { ...baseClips, ...prev.clips };
      delete clips[name];
      return { overrides: { ...s.overrides, [assetId]: { ...prev, clips } } };
    }),

  resetOverride: (assetId) =>
    set((s) => {
      const next = { ...s.overrides };
      delete next[assetId];
      return { overrides: next };
    }),

  // Wipe ALL saved tuning so every model falls back to its registry base
  // (e.g. the global 0.2× scale on static scene assets).
  resetAll: () => set({ overrides: {} }),
}));

useModelStudioStore.subscribe((state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.overrides));
  } catch {
    // ignore unavailable storage
  }
});

// Phase 87 — cross-window live sync: when the Model Studio window saves an override,
// the running game window reloads it (storage events only fire for OTHER windows).
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      useModelStudioStore.setState({ overrides: loadOverrides() });
    }
  });
}

// Base asset merged with any saved studio override (clips shallow-merged).
export function resolveModelAsset(assetId: string | undefined): ModelAsset | undefined {
  if (!assetId) return undefined;
  const base = MODEL_ASSETS[assetId];
  if (!base) return undefined;
  const o = useModelStudioStore.getState().overrides[assetId];
  if (!o) return base;
  return {
    ...base,
    scale: o.scale ?? base.scale,
    position: o.position ?? base.position,
    rotation: o.rotation ?? base.rotation,
    clips: o.clips ? { ...base.clips, ...o.clips } : base.clips,
  };
}
