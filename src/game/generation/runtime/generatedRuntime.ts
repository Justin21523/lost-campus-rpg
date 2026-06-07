import { useMemo } from 'react';
import { useGeneratedContentStore } from '../../../stores/generatedContentStore';
import { SEED_AREAS } from '../../../data/areas';
import type { Area } from '../../../types/area';
import type { AnyGeneratedDraft } from '../../../types/generatedDraft';
import type { YokaiSpawnRuleDef } from '../../../types/worldContent';
import { draftToAreas, draftSpawnRulesForArea, draftOwnsArea } from './runtimeAdapters';

// Phase 52/53/54 — runtime merge layer. Applied generated content (world packs,
// indoor levels, outdoor regions) is merged with the static seed data at read
// time so the world, map, travel and spawn systems treat it like real areas —
// without any source-data edits.

/** The drafts currently applied to the runtime world. */
export function getAppliedPacks(): AnyGeneratedDraft[] {
  const { approvedDrafts, appliedPackIds } = useGeneratedContentStore.getState();
  return approvedDrafts.filter((d) => appliedPackIds.includes(d.id));
}

/** Resolve an areaId to the applied draft that owns it, if any. */
export function findAppliedArea(areaId: string): { draft: AnyGeneratedDraft } | null {
  for (const draft of getAppliedPacks()) {
    if (draftOwnsArea(draft, areaId)) return { draft };
  }
  return null;
}

/** All applied generated areas (one per zone / one per indoor level). */
export function getGeneratedAreas(): Area[] {
  return getAppliedPacks().flatMap((d) => draftToAreas(d));
}

/** Make area connections symmetric: if A lists B as connected, B also lists A.
 *  Generated regions link back to seed areas via travel gates, but seed data is
 *  static and can't list the new region — so we add the reverse link at read time
 *  (cloning only the areas that gain a link; SEED_AREAS objects are never mutated). */
export function withReverseLinks(areas: Area[]): Area[] {
  const reverse = new Map<string, Set<string>>();
  for (const a of areas) {
    for (const target of a.connectedAreas ?? []) {
      if (target === a.id) continue;
      if (!reverse.has(target)) reverse.set(target, new Set());
      reverse.get(target)!.add(a.id);
    }
  }
  return areas.map((a) => {
    const add = reverse.get(a.id);
    if (!add) return a;
    const merged = new Set(a.connectedAreas ?? []);
    add.forEach((id) => merged.add(id));
    merged.delete(a.id);
    return merged.size === (a.connectedAreas?.length ?? 0) ? a : { ...a, connectedAreas: [...merged] };
  });
}

/** Generated yokai spawn rules for an area (merged into YokaiSpawnSystem). */
export function getGeneratedSpawnRulesForArea(areaId: string): YokaiSpawnRuleDef[] {
  const applied = findAppliedArea(areaId);
  if (!applied) return [];
  return draftSpawnRulesForArea(applied.draft, areaId);
}

// ── React hooks (reactive to apply / remove) ────────────────────────────────

function useAppliedDrafts(): AnyGeneratedDraft[] {
  const approvedDrafts = useGeneratedContentStore((s) => s.approvedDrafts);
  const appliedPackIds = useGeneratedContentStore((s) => s.appliedPackIds);
  return useMemo(
    () => approvedDrafts.filter((d) => appliedPackIds.includes(d.id)),
    [approvedDrafts, appliedPackIds],
  );
}

/** SEED_AREAS plus all applied generated areas, with symmetric connections so the
 *  map/minimap show generated regions linked both ways into the existing world. */
export function useMergedAreas(): Area[] {
  const applied = useAppliedDrafts();
  return useMemo(
    () => withReverseLinks([...SEED_AREAS, ...applied.flatMap((d) => draftToAreas(d))]),
    [applied],
  );
}

/** Set of areaIds that come from applied generated content. */
export function useGeneratedAreaIds(): Set<string> {
  const applied = useAppliedDrafts();
  return useMemo(() => {
    const ids = new Set<string>();
    for (const d of applied) for (const a of draftToAreas(d)) ids.add(a.id);
    return ids;
  }, [applied]);
}

/** The applied draft owning an areaId (for Environment to render by kind). */
export function useAppliedArea(areaId: string): { draft: AnyGeneratedDraft; areaId: string } | null {
  const applied = useAppliedDrafts();
  for (const draft of applied) {
    if (draftOwnsArea(draft, areaId)) return { draft, areaId };
  }
  return null;
}
