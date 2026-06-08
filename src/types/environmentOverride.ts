import type { TimeOfDay } from './randomEvent';

// Phase 98a — per-area Environment override (sky / fog / lighting). Stored in editorEnvironmentStore
// (localStorage + registry export), merged over the biome theme by resolveAreaEnvironment. Every
// field is optional so an override only changes what it sets; the rest falls back to the resolver's
// stable default or the live day/night system. No source data is written.

export type BackgroundMode = 'dynamic' | 'sky' | 'gradient' | 'solid';

// Lock the area's lighting to one time-of-day so it never darkens with the clock/weather.
export type LockTime = TimeOfDay | 'none';

// Ground rendering: 'default' = existing GLB tiles + flat colour ZoneFloor; 'flatPbr' = a flat
// three.js plane with a PBR material (textures referenced by path/URL from public/textures/).
export type GroundType = 'default' | 'flatPbr';

export interface PbrGroundConfig {
  albedoUrl?: string;     // base colour map (sRGB)
  normalUrl?: string;     // tangent-space normal map (linear)
  roughnessUrl?: string;  // roughness map (linear)
  aoUrl?: string;         // ambient-occlusion map (linear, needs uv1)
  repeat?: number;        // uniform tiling, default 8
  normalScale?: number;   // default 1
  roughness?: number;     // scalar fallback / multiplier, default 1
  metalness?: number;     // default 0
  tint?: string;          // colour multiply, default '#ffffff'
}

export interface EnvironmentOverride {
  backgroundMode?: BackgroundMode;

  // drei <Sky> params (used when backgroundMode === 'sky').
  sunElevationDeg?: number;   // 0 = horizon, 90 = straight up
  sunAzimuthDeg?: number;     // compass direction of the sun
  turbidity?: number;
  rayleigh?: number;
  mieCoefficient?: number;
  mieDirectionalG?: number;

  // Flat / gradient background colours.
  solidColor?: string;        // backgroundMode === 'solid'
  gradientTop?: string;       // backgroundMode === 'gradient'
  gradientBottom?: string;

  // Fog override (independent of background mode).
  fogEnabled?: boolean;
  fogColor?: string;
  fogNear?: number;
  fogFar?: number;

  // Pin lighting to a fixed time-of-day ('none' = follow the live clock).
  lockTimeOfDay?: LockTime;

  // Optional flat multipliers on the resolved ambient / directional intensity.
  ambientIntensity?: number;
  directionalIntensity?: number;

  // Colour of the large ground-catch plane (falls back to the area theme's groundColor).
  groundCatchColor?: string;

  // Ground surface (Phase 98b).
  groundType?: GroundType;
  pbrGround?: PbrGroundConfig;
}

// The stable, good-looking default applied to every OUTDOOR area when the global default mode is
// 'stableSky': a clear daytime drei Sky with lighting locked to noon (so it never goes dark).
export const DEFAULT_STABLE_OVERRIDE: EnvironmentOverride = {
  backgroundMode: 'sky',
  sunElevationDeg: 38,
  sunAzimuthDeg: 165,
  turbidity: 7,
  rayleigh: 1.6,
  mieCoefficient: 0.005,
  mieDirectionalG: 0.8,
  fogEnabled: true,
  lockTimeOfDay: 'day',
};

// Minute-of-day for each phase peak (mirrors the keyframes in worldAmbience.ts) so locked lighting
// can reuse getInterpolatedAmbience without the live clock.
export const LOCK_TIME_MINUTE: Record<TimeOfDay, number> = {
  night: 0,
  dawn: 390,
  day: 720,
  evening: 1110,
};
