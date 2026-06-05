import { create } from 'zustand';
import type { AnyGeneratedDraft } from '../types/generatedDraft';
import { draftKind } from '../types/generatedDraft';
import type { IndoorLevelDraft } from '../types/indoorLevel';
import type { GeneratedWorldPackDraft } from '../types/generatedWorld';
import type { OutdoorRegionDraft } from '../types/outdoorRegion';
import { usePlayerStore } from './playerStore';
import { useUiStore } from './uiStore';
import { resolveZoneSpawn } from '../game/generation/runtime/zoneGeometry';
import { indoorGroundSpawn } from '../game/generation/runtime/indoorConverters';

// Phase 51/53/54 — sandbox preview mode for any LLM-generated draft (world pack,
// indoor level, outdoor region). Holds a snapshot; while non-null the app swaps
// the normal Scene for a throwaway preview scene. Never touches official data.

export interface PreviewOverlays {
  // shared / world-pack
  zoneBounds: boolean;
  buildingBounds: boolean;
  roomLabels: boolean;
  npcLabels: boolean;
  yokaiSpawnLabels: boolean;
  eventTriggerLabels: boolean;
  questMarkers: boolean;
  travelGates: boolean;
  // indoor
  floorBounds: boolean;
  openings: boolean;
  stairwells: boolean;
  // outdoor
  landmarks: boolean;
  terrain: boolean;
  water: boolean;
}

const DEFAULT_OVERLAYS: PreviewOverlays = {
  zoneBounds: true,
  buildingBounds: true,
  roomLabels: true,
  npcLabels: true,
  yokaiSpawnLabels: true,
  eventTriggerLabels: true,
  questMarkers: true,
  travelGates: true,
  floorBounds: true,
  openings: true,
  stairwells: true,
  landmarks: true,
  terrain: true,
  water: true,
};

interface WorldPreviewState {
  /** The draft snapshot being previewed. `null` = preview inactive. */
  draft: AnyGeneratedDraft | null;
  overlays: PreviewOverlays;
  /** Player position before entering preview, restored on exit. */
  returnPosition: { x: number; y: number; z: number } | null;
  enterPreview: (draft: AnyGeneratedDraft) => void;
  exitPreview: () => void;
  toggleOverlay: (key: keyof PreviewOverlays) => void;
}

function previewSpawn(draft: AnyGeneratedDraft): { x: number; y: number; z: number } {
  if (draftKind(draft) === 'indoor') {
    const s = indoorGroundSpawn(draft as IndoorLevelDraft);
    return { x: s.x, y: s.y + 1, z: s.z };
  }
  const zoneBased = draft as GeneratedWorldPackDraft | OutdoorRegionDraft;
  const zone = zoneBased.zones[0];
  if (zone) {
    const s = resolveZoneSpawn(zoneBased, zone);
    return { x: s.x, y: s.y + 2, z: s.z };
  }
  return { x: 0, y: 2, z: 0 };
}

export const useWorldPreviewStore = create<WorldPreviewState>((set, get) => ({
  draft: null,
  overlays: { ...DEFAULT_OVERLAYS },
  returnPosition: null,

  enterPreview: (draft) => {
    const returnPosition = usePlayerStore.getState().position;
    useUiStore.getState().closePanel();
    set({ draft, returnPosition, overlays: { ...DEFAULT_OVERLAYS } });
    usePlayerStore.getState().requestSpawn(previewSpawn(draft));
  },

  exitPreview: () => {
    const { returnPosition } = get();
    if (returnPosition) usePlayerStore.getState().requestSpawn(returnPosition);
    set({ draft: null, returnPosition: null });
  },

  toggleOverlay: (key) =>
    set((s) => ({ overlays: { ...s.overlays, [key]: !s.overlays[key] } })),
}));
