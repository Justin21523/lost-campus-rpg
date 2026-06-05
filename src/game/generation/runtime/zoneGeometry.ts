import type {
  GeneratedZoneDraft,
  GeneratedZoneBounds,
} from '../../../types/generatedWorld';

// Phase 52 (quality) — content-aware zone geometry.
//
// Real LLM output frequently ships a zone whose declared `bounds` are
// disconnected from where its content (buildings / npcs / decorations / spawns)
// actually sits — e.g. bounds [100..200] while every entity is near the origin.
// Trusting `bounds`/`spawnPoint` blindly drops the player in an empty patch far
// from the content. These helpers derive placement from the real content extent,
// falling back to the declared values only when they are coherent.

export type Vec3 = [number, number, number];

const BOUNDS_PAD = 4;

interface ZonedPos { zoneId: string; position: Vec3 }
interface ZonedOptPos { zoneId: string; position?: Vec3 }

// Phase 54: structural source so both world packs and outdoor regions (which lack
// `buildings`) can share these helpers — every array is optional.
export interface ZoneContentSource {
  zones: GeneratedZoneDraft[];
  buildings?: ZonedPos[];
  decorations?: ZonedPos[];
  npcs?: ZonedPos[];
  yokaiSpawns?: ZonedOptPos[];
  explorationPoints?: ZonedPos[];
  randomEventTriggers?: ZonedOptPos[];
  travelGates?: { fromZoneId: string; toZoneId: string }[];
  recommendedLevel?: number;
}

/** All explicit entity positions belonging to a zone. */
export function zoneContentPositions(
  pack: ZoneContentSource,
  zoneId: string,
): Vec3[] {
  const out: Vec3[] = [];
  (pack.buildings ?? []).forEach((b) => b.zoneId === zoneId && out.push(b.position));
  (pack.decorations ?? []).forEach((d) => d.zoneId === zoneId && out.push(d.position));
  (pack.npcs ?? []).forEach((n) => n.zoneId === zoneId && out.push(n.position));
  (pack.yokaiSpawns ?? []).forEach((s) => s.zoneId === zoneId && s.position && out.push(s.position));
  (pack.explorationPoints ?? []).forEach((e) => e.zoneId === zoneId && out.push(e.position));
  (pack.randomEventTriggers ?? []).forEach((e) => e.zoneId === zoneId && e.position && out.push(e.position));
  return out;
}

export function computeAABB(positions: Vec3[]): GeneratedZoneBounds | null {
  if (positions.length === 0) return null;
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const [x, , z] of positions) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return { minX, maxX, minZ, maxZ };
}

function boundsContain(b: GeneratedZoneBounds, x: number, z: number): boolean {
  return x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ;
}

function centroid(positions: Vec3[]): { x: number; z: number } {
  const sum = positions.reduce((a, [x, , z]) => ({ x: a.x + x, z: a.z + z }), { x: 0, z: 0 });
  return { x: sum.x / positions.length, z: sum.z / positions.length };
}

/** True when the declared bounds plausibly enclose the zone's content. */
export function boundsEncloseContent(
  pack: ZoneContentSource,
  zone: GeneratedZoneDraft,
): boolean {
  const positions = zoneContentPositions(pack, zone.id);
  if (positions.length === 0) return true; // nothing to enclose
  const c = centroid(positions);
  return boundsContain(zone.bounds, c.x, c.z);
}

/** Bounds to actually render the zone footprint with: declared bounds when they
 *  enclose the content, otherwise a padded box around the real content. */
export function effectiveZoneBounds(
  pack: ZoneContentSource,
  zone: GeneratedZoneDraft,
): GeneratedZoneBounds {
  const positions = zoneContentPositions(pack, zone.id);
  const aabb = computeAABB([...positions, zone.spawnPoint]);
  if (!aabb) return zone.bounds;
  if (boundsEncloseContent(pack, zone)) return zone.bounds;
  return {
    minX: aabb.minX - BOUNDS_PAD,
    maxX: aabb.maxX + BOUNDS_PAD,
    minZ: aabb.minZ - BOUNDS_PAD,
    maxZ: aabb.maxZ + BOUNDS_PAD,
  };
}

/** Centre of the effective (content-aware) zone bounds. */
export function effectiveZoneCenter(
  pack: ZoneContentSource,
  zone: GeneratedZoneDraft,
): Vec3 {
  const b = effectiveZoneBounds(pack, zone);
  return [(b.minX + b.maxX) / 2, 0, (b.minZ + b.maxZ) / 2];
}

/** A spawn point guaranteed to sit among the zone's content. Prefers the
 *  declared spawnPoint when it lands inside the content extent, otherwise uses
 *  the content centroid (falling back to bounds centre when the zone is empty). */
export function resolveZoneSpawn(
  pack: ZoneContentSource,
  zone: GeneratedZoneDraft,
): { x: number; y: number; z: number } {
  const sp = zone.spawnPoint;
  const y = sp?.[1] ?? 0;
  const positions = zoneContentPositions(pack, zone.id);
  const aabb = computeAABB(positions);

  if (aabb) {
    const inContent =
      !!sp &&
      sp[0] >= aabb.minX - BOUNDS_PAD &&
      sp[0] <= aabb.maxX + BOUNDS_PAD &&
      sp[2] >= aabb.minZ - BOUNDS_PAD &&
      sp[2] <= aabb.maxZ + BOUNDS_PAD;
    if (inContent) return { x: sp[0], y, z: sp[2] };
    const c = centroid(positions);
    return { x: c.x, y, z: c.z };
  }

  const b = zone.bounds;
  if (sp && boundsContain(b, sp[0], sp[2])) return { x: sp[0], y, z: sp[2] };
  return { x: (b.minX + b.maxX) / 2, y, z: (b.minZ + b.maxZ) / 2 };
}
