import type {
  GeneratedZoneDraft,
  GeneratedBuildingType,
} from '../../../types/generatedWorld';
import type { ZoneBasedDraft } from '../../../types/generatedDraft';
import { effectiveZoneCenter, resolveZoneSpawn } from '../runtime/zoneGeometry';

// Phase 51 — shared helpers for the sandbox preview renderers.

export type Vec3 = [number, number, number];

/** Content-aware centre of a zone (falls back to declared bounds when coherent). */
export function zoneCenter(pack: ZoneBasedDraft, zone: GeneratedZoneDraft): Vec3 {
  return effectiveZoneCenter(pack, zone);
}

/** Best-effort position fallback for an entity that may lack an explicit one.
 *  Falls back to a content-aware spawn so markers never float in empty space. */
export function positionForZone(
  draft: ZoneBasedDraft,
  zoneId: string,
  explicit?: Vec3,
): Vec3 {
  if (explicit) return explicit;
  const zone = draft.zones.find((z) => z.id === zoneId);
  if (zone) {
    const s = resolveZoneSpawn(draft, zone);
    return [s.x, s.y, s.z];
  }
  return [0, 0, 0];
}

const BUILDING_COLORS: Record<GeneratedBuildingType, string> = {
  school_building: '#6b7280',
  shrine: '#b45309',
  shop: '#0d9488',
  warehouse: '#52525b',
  outdoor_structure: '#4d7c0f',
  generic: '#94a3b8',
};

export function buildingColor(type: GeneratedBuildingType): string {
  return BUILDING_COLORS[type] ?? BUILDING_COLORS.generic;
}
