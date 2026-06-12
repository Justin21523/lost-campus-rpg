import type { SurfaceDefinition, SurfaceZoneDef } from '../../types/surface';

// Seed surfaces + zones. Empty by default — authors create them in Edit Mode (🛣 Surfaces tab). Persisted by
// editorSurfaceStore; round-trips via the content registry (domain 'editorSurface').
export const SURFACE_SEED: SurfaceDefinition[] = [];
export const SURFACE_ZONE_SEED: SurfaceZoneDef[] = [];
