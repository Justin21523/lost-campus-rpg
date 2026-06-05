import type { GeneratedWorldPackDraft } from './generatedWorld';
import type { IndoorLevelDraft } from './indoorLevel';
import type { OutdoorRegionDraft } from './outdoorRegion';

// Phase 53/54 — the union of every generated draft kind. Lives in its own module
// to avoid a cycle between generatedWorld.ts and the indoor/outdoor type modules.
export type AnyGeneratedDraft =
  | GeneratedWorldPackDraft
  | IndoorLevelDraft
  | OutdoorRegionDraft;

/** Drafts laid out as zones (world packs + outdoor regions) — share converters/renderers. */
export type ZoneBasedDraft = GeneratedWorldPackDraft | OutdoorRegionDraft;

/** Discriminant accessor (world packs may omit `kind` for back-compat). */
export function draftKind(d: AnyGeneratedDraft): 'worldPack' | 'indoor' | 'outdoor' {
  return d.kind ?? 'worldPack';
}
