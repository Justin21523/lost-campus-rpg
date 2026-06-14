import { create } from 'zustand';
import type { SpiritModelStatus } from '../types/spiritModel';

// Phase 32 — local dev manager state. Holds in-memory modelStatus overrides for
// the admin panel, persisted to its own localStorage key (NOT the game save) so
// dev metadata never pollutes player saves.

const STORAGE_KEY = 'lost-spirit-manager-v1';
const VALID_STATUS: SpiritModelStatus[] = ['stub', 'inProgress', 'ready', 'needsRigging'];

function loadOverrides(): Record<string, SpiritModelStatus> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const out: Record<string, SpiritModelStatus> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'string' && VALID_STATUS.includes(v as SpiritModelStatus)) {
        out[k] = v as SpiritModelStatus;
      }
    }
    return out;
  } catch {
    return {};
  }
}

interface ManagerState {
  modelStatusOverrides: Record<string, SpiritModelStatus>;
  setModelStatusOverride: (spiritId: string, status: SpiritModelStatus) => void;
  clearModelStatusOverride: (spiritId: string) => void;
}

export const useSpiritManagerStore = create<ManagerState>((set) => ({
  modelStatusOverrides: loadOverrides(),
  setModelStatusOverride: (spiritId, status) =>
    set((s) => ({ modelStatusOverrides: { ...s.modelStatusOverrides, [spiritId]: status } })),
  clearModelStatusOverride: (spiritId) =>
    set((s) => {
      const next = { ...s.modelStatusOverrides };
      delete next[spiritId];
      return { modelStatusOverrides: next };
    }),
}));

// Persist overrides to localStorage on every change.
useSpiritManagerStore.subscribe((state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.modelStatusOverrides));
  } catch {
    // ignore unavailable storage
  }
});
