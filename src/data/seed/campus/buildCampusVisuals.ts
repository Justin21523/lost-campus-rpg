import type { Landmark } from '../../../stores/editorLandmarkStore';
import type { LayoutPreset } from '../../../stores/editorLayoutStore';
import type { Vec3 } from '../../../game/edit/sceneEditMerge';
import { CAMPUS_AREAS, campusLandmarkId, decorForIndex } from './campusAreas';

// Phase 9c — visual dressing per outdoor area, all into editor stores (gizmo-editable in Edit Mode):
//  • one named Landmark (stub pillar — no model needed) at the area centre.
//  • one Layout preset with a couple of decor set-pieces (valid registry ids).
const off = (s: Vec3, dx: number, dz: number): Vec3 => [s[0] + dx, s[1], s[2] + dz];

export const CAMPUS_LANDMARKS: Landmark[] = CAMPUS_AREAS.map((area) => ({
  id: campusLandmarkId(area.areaId),
  areaId: area.areaId,
  name: `${area.name} Marker`,
  position: off(area.spawn, 0, 6),
  modelAssetId: null, // stub pillar (always renders; no asset dependency)
}));

// areaId → presets, and areaId → active preset id.
export const CAMPUS_LAYOUT_PRESETS: Record<string, LayoutPreset[]> = {};
export const CAMPUS_LAYOUT_ACTIVE: Record<string, string> = {};

CAMPUS_AREAS.forEach((area, i) => {
  const presetId = `clayout_${area.areaId.replace(/^area_/, '')}`;
  CAMPUS_LAYOUT_PRESETS[area.areaId] = [{
    id: presetId, name: 'Campus Dressing',
    pieces: [
      { id: `${presetId}_p1`, assetId: decorForIndex(i), position: off(area.spawn, 6, -4), rotation: [0, 0, 0], scale: 1, normalize: 2 },
      { id: `${presetId}_p2`, assetId: decorForIndex(i + 1), position: off(area.spawn, -6, -4), rotation: [0, Math.PI / 2, 0], scale: 1, normalize: 2 },
    ],
  }];
  CAMPUS_LAYOUT_ACTIVE[area.areaId] = presetId;
});
