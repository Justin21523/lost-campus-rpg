import { create } from 'zustand';
import { useEditorEnvironmentStore } from './editorEnvironmentStore';
import type { TerrainConfig } from '../types/environmentOverride';

// Phase 98d — undo stack for terrain edits (sculpt / paint / region apply). Before each commit we push
// the area's PRE-edit terrain override; Ctrl+Z pops and restores it. Snapshots reference the immutable
// override objects (setOverride always creates new ones), so no deep copy is needed.

interface Snapshot { areaId: string; terrain: TerrainConfig | undefined; }
const MAX = 40;

interface TerrainHistoryState {
  past: Snapshot[];
  push: (areaId: string) => void;
  undo: () => boolean;
  clear: () => void;
}

export const useTerrainHistoryStore = create<TerrainHistoryState>((set, get) => ({
  past: [],
  push: (areaId) =>
    set((s) => ({ past: [...s.past, { areaId, terrain: useEditorEnvironmentStore.getState().overrides[areaId]?.terrain }].slice(-MAX) })),
  undo: () => {
    const past = get().past;
    if (past.length === 0) return false;
    const snap = past[past.length - 1];
    set({ past: past.slice(0, -1) });
    useEditorEnvironmentStore.getState().setOverride(snap.areaId, { terrain: snap.terrain });
    return true;
  },
  clear: () => set({ past: [] }),
}));
