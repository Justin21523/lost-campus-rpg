import { SEED_AREAS } from '../../areas';
import { getInteriorScene } from '../../interiorScenes';
import { YOKAI_DEFINITIONS, YOKAI_CODEX_PROFILES } from '../../yokaiDefinitions';
import { getYokaiModelProfile } from '../../yokaiModelProfiles';
import { MODEL_ASSETS, PLAYER_MODEL_ASSET_ID } from '../../yokaiModelAssets';
import type { Vec3 } from '../../../game/edit/sceneEditMerge';

// Phase 9 — the campus content pack config. One entry per OUTDOOR area (interior building floors excluded via
// getInteriorScene). The build* modules turn this into editor-store content (NPCs / dialogue / quests / landmarks
// / map points / portals) with STABLE ids derived from the area id, so every object is editable in Edit Mode and
// mergeMissingFromSeed is idempotent. yokai integration: each area's `yokaiIds` come from the codex's
// firstSeenAreaIds, so quests can discover/befriend the area's own yokai.

export interface CampusArea {
  areaId: string;
  name: string;
  spawn: Vec3;          // area spawn point (content is placed around it)
  connected: string[];  // neighbouring area ids (portal targets)
  yokaiIds: string[];   // codex ids first seen here (may be empty)
}

// area id → codex ids first seen there (from the codex profiles, which carry firstSeenAreaIds).
const AREA_YOKAI: Record<string, string[]> = (() => {
  const m: Record<string, string[]> = {};
  for (const p of YOKAI_CODEX_PROFILES) for (const a of p.firstSeenAreaIds ?? []) (m[a] ??= []).push(p.id);
  return m;
})();

// Playable/visible yokai models (same resolution the Yokai Picker uses) — used to vary NPC avatars; always valid.
export const MODEL_POOL: string[] = (() => {
  const ids = YOKAI_DEFINITIONS
    .map((d) => getYokaiModelProfile(d.modelProfileId)?.modelAssetId ?? '')
    .filter((id) => id && MODEL_ASSETS[id]);
  return ids.length ? Array.from(new Set(ids)) : [PLAYER_MODEL_ASSET_ID];
})();

export const CAMPUS_AREAS: CampusArea[] = SEED_AREAS
  .filter((a) => !getInteriorScene(a.id))
  .map((a) => ({
    areaId: a.id,
    name: a.name,
    spawn: [a.spawnPoint.x, a.spawnPoint.y, a.spawnPoint.z] as Vec3,
    connected: a.connectedAreas ?? [],
    yokaiIds: AREA_YOKAI[a.id] ?? [],
  }));

// ── Stable id helpers (shared across all build* modules so cross-references line up) ──
const slug = (areaId: string): string => areaId.replace(/^area_/, '');
export const campusGuideNpcId = (areaId: string): string => `cnpc_${slug(areaId)}_guide`;
export const campusResidentNpcId = (areaId: string): string => `cnpc_${slug(areaId)}_resident`;
export const campusQuestId = (areaId: string): string => `cquest_${slug(areaId)}`;
export const campusLandmarkId = (areaId: string): string => `clmk_${slug(areaId)}`;
export const campusMapPointId = (areaId: string): string => `cmp_${slug(areaId)}`;
export const campusPortalId = (fromId: string, toId: string): string => `cportal_${slug(fromId)}__${slug(toId)}`;
export const campusDialogueId = (npcId: string, kind: 'intro' | 'done' | 'night'): string => `dlg_${npcId}_${kind}`;

export const modelForIndex = (i: number): string => MODEL_POOL[i % MODEL_POOL.length];

// Non-yokai models (decor / props / buildings / scenes) for layout set-pieces — resolved from the live
// registry so the ids are always valid; falls back to the yokai pool if none are discovered.
export const DECOR_POOL: string[] = (() => {
  const ids = Object.entries(MODEL_ASSETS).filter(([, a]) => a.category !== 'yokai').map(([id]) => id);
  return ids.length ? ids : MODEL_POOL;
})();
export const decorForIndex = (i: number): string => DECOR_POOL[i % DECOR_POOL.length];
