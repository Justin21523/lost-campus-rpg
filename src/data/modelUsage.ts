import { MODEL_ASSETS } from './yokaiModelAssets';
import * as registry from './sceneModelRegistry';
import { SCENE_SET_PIECES, GROUND_TILING } from './sceneSetPieces';

// Phase 86 — coverage audit. Collects every asset id referenced by a renderer
// registry, a scene set-piece, or the ground tiling, so we can prove that every
// downloaded model is actually used somewhere. (Yokai-category assets are always
// used via the player / yokai / NPC systems and are excluded from the "unused" set.)

export function getReferencedAssetIds(): Set<string> {
  const ids = new Set<string>();
  for (const map of Object.values(registry)) {
    if (map && typeof map === 'object') {
      for (const v of Object.values(map as Record<string, string>)) ids.add(v);
    }
  }
  for (const pieces of Object.values(SCENE_SET_PIECES)) {
    for (const p of pieces) ids.add(p.assetId);
  }
  for (const cfg of Object.values(GROUND_TILING)) ids.add(cfg.assetId);
  return ids;
}

/** Non-yokai assets that are not placed/referenced anywhere. Should be empty. */
export function getUnusedAssetIds(): string[] {
  const referenced = getReferencedAssetIds();
  return Object.values(MODEL_ASSETS)
    .filter((a) => a.category !== 'yokai' && !referenced.has(a.id))
    .map((a) => a.id);
}

export function getModelCoverage(): { total: number; used: number; unused: string[] } {
  const sceneAssets = Object.values(MODEL_ASSETS).filter((a) => a.category !== 'yokai');
  const unused = getUnusedAssetIds();
  return { total: sceneAssets.length, used: sceneAssets.length - unused.length, unused };
}
