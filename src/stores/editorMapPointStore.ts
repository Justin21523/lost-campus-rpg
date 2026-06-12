import { create } from 'zustand';
import { CAMPUS_MAP_POINTS } from '../data/seed/campus/buildCampusNav';

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

// Lightweight per-area named map points (📍 Map Points tab) — labelled location markers placed/dragged in Edit
// Mode (DataBackedPlacement). A fork-local standalone store (POLI carried these inside editorWorldStore, which
// this fork doesn't use). localStorage-persisted; round-trips via the content registry (domain 'editorMapPoint').
export interface MapPoint {
  id: string;
  areaId: string;
  name: string;
  position: [number, number, number];
  icon?: string; // a short emoji/label shown above the marker
}

interface EditorMapPointState {
  points: MapPoint[];
  addPoint: (areaId: string) => string;
  updatePoint: (id: string, patch: Partial<MapPoint>) => void;
  removePoint: (id: string) => void;
  importState: (data: { points?: MapPoint[] }) => void;
  mergeMissingFromSeed: () => void; // Phase 9d — backfill campus map points (idempotent, by id)
  reset: () => void;
}

const STORAGE_KEY = 'lost-yokai-editor-mappoint-v1';

function persist(points: MapPoint[]): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ points })); } catch { /* ignore */ }
}
function load(): MapPoint[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) { const p = JSON.parse(raw); if (Array.isArray(p.points)) return p.points; }
  } catch { /* ignore */ }
  return clone(CAMPUS_MAP_POINTS); // Phase 9d — fresh install ships the campus map points
}

export const useEditorMapPointStore = create<EditorMapPointState>((set, get) => {
  const save = () => persist(get().points);
  return {
    points: load(),
    addPoint: (areaId) => {
      const id = `mpt_${Date.now().toString(36)}${Math.floor(Math.random() * 1e4)}`;
      const pt: MapPoint = { id, areaId, name: 'New Point', position: [0, 0, 4], icon: '📍' };
      set({ points: [...get().points, pt] }); save();
      return id;
    },
    updatePoint: (id, patch) => { set({ points: get().points.map((p) => (p.id === id ? { ...p, ...patch } : p)) }); save(); },
    removePoint: (id) => { set({ points: get().points.filter((p) => p.id !== id) }); save(); },
    importState: (data) => { set({ points: Array.isArray(data.points) ? data.points : get().points }); save(); },
    mergeMissingFromSeed: () => {
      const have = new Set(get().points.map((p) => p.id));
      const add = CAMPUS_MAP_POINTS.filter((p) => !have.has(p.id));
      if (add.length) { set({ points: [...get().points, ...clone(add)] }); save(); }
    },
    reset: () => { set({ points: [] }); save(); },
  };
});

export function getMapPointsForArea(areaId: string): MapPoint[] {
  return useEditorMapPointStore.getState().points.filter((p) => p.areaId === areaId);
}
