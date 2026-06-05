import { create } from 'zustand';
import { MODEL_ASSETS, type ModelAsset } from '../data/yokaiModelAssets';

// Phase 42 — the Model Studio lets a dev tune each GLB's scale / offset / rotation
// and which animation index is idle/walk, then save. Tuned values are kept in their
// own localStorage key (NOT the game save) and merged over the base MODEL_ASSETS.

const STORAGE_KEY = 'lost-yokai-model-studio-v1';

export type ModelAssetOverride = Partial<Pick<ModelAsset, 'scale' | 'yOffset' | 'rotationY' | 'idleClip' | 'walkClip'>>;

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
  setOverride: (assetId: string, patch: ModelAssetOverride) => void;
  resetOverride: (assetId: string) => void;
}

export const useModelStudioStore = create<ModelStudioState>((set) => ({
  overrides: loadOverrides(),
  setOverride: (assetId, patch) =>
    set((s) => ({ overrides: { ...s.overrides, [assetId]: { ...s.overrides[assetId], ...patch } } })),
  resetOverride: (assetId) =>
    set((s) => {
      const next = { ...s.overrides };
      delete next[assetId];
      return { overrides: next };
    }),
}));

useModelStudioStore.subscribe((state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.overrides));
  } catch {
    // ignore unavailable storage
  }
});

// Base asset merged with any saved studio override. Used by all in-game renderers.
export function resolveModelAsset(assetId: string | undefined): ModelAsset | undefined {
  if (!assetId) return undefined;
  const base = MODEL_ASSETS[assetId];
  if (!base) return undefined;
  const override = useModelStudioStore.getState().overrides[assetId];
  return override ? { ...base, ...override } : base;
}
