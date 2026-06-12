// Per-surface type tags. The full per-surface movement/feel definitions (multipliers, particles, sounds) land
// with the surface system (Phase 4); this minimal type is needed earlier by the collision metadata model.
export type SurfaceType =
  | 'asphalt'
  | 'sidewalk'
  | 'grass'
  | 'dirt'
  | 'mud'
  | 'sand'
  | 'gravel'
  | 'wood'
  | 'metal'
  | 'water'
  | 'ice'
  | 'boostSurface'
  | 'guidedRoad'
  | 'custom';

export const SURFACE_TYPES: SurfaceType[] = [
  'asphalt', 'sidewalk', 'grass', 'dirt', 'mud', 'sand', 'gravel', 'wood', 'metal',
  'water', 'ice', 'boostSurface', 'guidedRoad', 'custom',
];

// A placed surface zone: a flat area that applies a SurfaceDefinition's movement multipliers to followers/the
// player while they stand on it (sensor enter/exit → surfaceField). Authored/dragged in the Surfaces tab.
export interface SurfaceZoneDef {
  id: string;
  areaId: string;
  surfaceId: string;                 // → SurfaceDefinition.id
  position: [number, number, number];
  size: [number, number];            // x / z extents (flat pad)
  enabled: boolean;
}

export interface SurfaceDefinition {
  id: string;
  name: string;
  surfaceType: SurfaceType;
  friction: number;
  accelerationMultiplier: number;
  maxSpeedMultiplier: number;
  steeringMultiplier: number;
  brakingMultiplier: number;
  pathAssistStrength: number;     // 0 = none; >0 nudges followers toward linkedPath
  enterPathFollow: boolean;
  linkedPathId?: string;
  footstepSoundId?: string;
  drivingSoundId?: string;
  particleEffectId?: string;
  enterAnimationId?: string;
  moveAnimationId?: string;
  exitAnimationId?: string;
  tags: string[];
}
