// Phase 105 (perf) — single source of truth for render/quality tunables. Every quality-sensitive
// knob lives here as a preset so the Canvas, shadows, character culling, and world density can all
// read from one place and the Graphics panel / auto-adapter can switch presets coherently.
//
// Design intent: `high` ≈ the project's pre-optimization look (so picking High changes nothing
// visually except the DPR cap and a tighter — but still generous — far plane), while `medium`
// (the default) and `low` progressively trade fidelity for stability on GPU-limited machines.

export type QualityLevel = 'low' | 'medium' | 'high';

export interface QualityPreset {
  /** Upper bound for the renderer device-pixel-ratio (lower = far fewer pixels to shade). */
  maxDpr: number;
  /** MSAA on the default framebuffer. */
  antialias: boolean;
  /** Whether the renderer renders shadow maps at all. */
  shadows: boolean;
  /** Directional-light shadow map resolution (px, square). */
  shadowMapSize: number;
  /** Half-extent (world units) of the directional light's orthographic shadow frustum. */
  shadowRadius: number;
  /** Camera far plane. The old value (20000) made an enormous shadow/precision range. */
  cameraFar: number;
  /** Max number of characters that may clone a GLB + run an animation mixer at once. */
  maxAnimatedCharacters: number;
  /** Beyond this distance (world units) from the player a character is not rendered. */
  characterCullDistance: number;
  /** Multiplier (0..1) on procedural scatter (tree/grass/rock) spawn counts. */
  proceduralDensity: number;
  /** Chunk radius for the procedural outdoor layer (2 → 5×5 chunks, 1 → 3×3). */
  proceduralChunkRadius: number;
}

export const QUALITY_PRESETS: Record<QualityLevel, QualityPreset> = {
  low: {
    maxDpr: 1,
    antialias: false,
    shadows: false,
    shadowMapSize: 512,
    shadowRadius: 40,
    cameraFar: 500,
    maxAnimatedCharacters: 6,
    characterCullDistance: 40,
    proceduralDensity: 0.4,
    proceduralChunkRadius: 1,
  },
  medium: {
    maxDpr: 1.5,
    antialias: true,
    shadows: true,
    shadowMapSize: 1024,
    shadowRadius: 60,
    cameraFar: 700,
    maxAnimatedCharacters: 10,
    characterCullDistance: 55,
    proceduralDensity: 0.7,
    proceduralChunkRadius: 2,
  },
  high: {
    maxDpr: 2,
    antialias: true,
    shadows: true,
    shadowMapSize: 2048,
    shadowRadius: 90,
    cameraFar: 1200,
    maxAnimatedCharacters: 16,
    characterCullDistance: 80,
    proceduralDensity: 1,
    proceduralChunkRadius: 2,
  },
};

export const QUALITY_LEVELS: QualityLevel[] = ['low', 'medium', 'high'];
export const DEFAULT_QUALITY: QualityLevel = 'medium';
export const DEFAULT_AUTO_ADAPT = true;

export const getPreset = (q: QualityLevel): QualityPreset => QUALITY_PRESETS[q] ?? QUALITY_PRESETS.medium;
