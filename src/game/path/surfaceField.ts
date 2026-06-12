import type { SurfaceDefinition } from '../../types/surface';

// Tracks the player's current surface zone (most-recently entered) for VFX (SurfaceFxLayer). A surface zone calls
// enterSurface on intersection-enter and exitSurface on exit; the most recently entered still-active surface
// wins. Ported from the POLI kit fork — the POLI player-movement multiplier writes (playerMotion) are dropped
// (this fork's player controller differs); path followers read editorSurfaceStore directly for their friction.
const active = new Map<string, SurfaceDefinition>(); // objectId → surface (insertion order = recency)

// The player's current surface (most-recently entered), exposed for VFX. '' = default ground.
export const surfaceField = { currentType: '' as string };

function recompute(): void {
  let def: SurfaceDefinition | undefined;
  for (const d of active.values()) def = d; // last (most-recent) wins
  surfaceField.currentType = def?.surfaceType ?? '';
}

export function enterSurface(objectId: string, def: SurfaceDefinition): void {
  active.delete(objectId); // re-insert so it becomes the most recent
  active.set(objectId, def);
  recompute();
}

export function exitSurface(objectId: string): void {
  if (active.delete(objectId)) recompute();
}
