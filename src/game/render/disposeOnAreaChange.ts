import { Cache } from 'three';

// Phase 105 (perf) — called when the player changes area. Frees three.js's raw-file download cache
// (GLB/texture arraybuffers held by FileLoader). This is regression-SAFE: it does NOT dispose live
// GPU geometry/materials — those are released by R3F when the previous area's tree unmounts, and
// SkeletonUtils character clones SHARE geometry/materials with the cached source, so force-disposing
// the parsed-GLTF cache here would blank out any still-mounted clone. Bounding VRAM growth is handled
// instead by the distance-cull + character budget (Phase 2), which caps concurrent GPU uploads.
export function disposeOnAreaChange(): void {
  try {
    Cache.clear();
  } catch {
    // ignore — best-effort memory hygiene
  }
}
