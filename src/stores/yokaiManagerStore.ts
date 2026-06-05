import { create } from 'zustand';
import type { YokaiModelStatus } from '../types/yokaiModel';

// Phase 32 — local dev manager state. Holds in-memory modelStatus overrides for
// the admin panel, persisted to its own localStorage key (NOT the game save) so
// dev metadata never pollutes player saves.

const STORAGE_KEY = 'lost-yokai-manager-v1';
const VALID_STATUS: YokaiModelStatus[] = ['stub', 'inProgress', 'ready', 'needsRigging'];

function loadOverrides(): Record<string, YokaiModelStatus> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const out: Record<string, YokaiModelStatus> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'string' && VALID_STATUS.includes(v as YokaiModelStatus)) {
        out[k] = v as YokaiModelStatus;
      }
    }
    return out;
  } catch {
    return {};
  }
}

interface ManagerState {
  modelStatusOverrides: Record<string, YokaiModelStatus>;
  setModelStatusOverride: (yokaiId: string, status: YokaiModelStatus) => void;
  clearModelStatusOverride: (yokaiId: string) => void;
}

export const useYokaiManagerStore = create<ManagerState>((set) => ({
  modelStatusOverrides: loadOverrides(),
  setModelStatusOverride: (yokaiId, status) =>
    set((s) => ({ modelStatusOverrides: { ...s.modelStatusOverrides, [yokaiId]: status } })),
  clearModelStatusOverride: (yokaiId) =>
    set((s) => {
      const next = { ...s.modelStatusOverrides };
      delete next[yokaiId];
      return { modelStatusOverrides: next };
    }),
}));

// Persist overrides to localStorage on every change.
useYokaiManagerStore.subscribe((state) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.modelStatusOverrides));
  } catch {
    // ignore unavailable storage
  }
});
