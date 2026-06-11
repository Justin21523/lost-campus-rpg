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
