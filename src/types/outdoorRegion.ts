import type {
  GeneratedContentMetadata,
  GeneratedContentBudget,
  GeneratedContentStatus,
  GeneratedZoneDraft,
  GeneratedTerrainPatch,
  GeneratedDecorationDraft,
  GeneratedNPCDraft,
  GeneratedYokaiSpawnRule,
  GeneratedExplorationPointDraft,
  GeneratedRandomEventDraft,
  GeneratedTravelGateDraft,
  GeneratedMapMarkerDraft,
  GeneratedBossDraft,
  ValidationReport,
} from './generatedWorld';

// Phase 54 — LLM Outdoor Region draft (large outdoor areas).
// Reuses GeneratedZoneDraft + the shared per-entity types, adds outdoor-specific
// geometry: elevation areas, roads/paths, water, bridges, landmarks.

export type OutdoorBiome =
  | 'campus'
  | 'city'
  | 'shoppingStreet'
  | 'residential'
  | 'forest'
  | 'mountain'
  | 'coast'
  | 'ocean'
  | 'port'
  | 'airport'
  | 'sky'
  | 'underground'
  | 'yokaiRealm';

export interface ElevationArea {
  id: string;
  zoneId: string;
  position: [number, number, number];
  size: [number, number]; // [w, d]
  height: number;
  label: string;
  needsReview: true;
}

export interface RoadPath {
  id: string;
  zoneId: string;
  points: [number, number][]; // [x, z] waypoints
  width: number;
  label: string;
  needsReview: true;
}

export interface WaterArea {
  id: string;
  zoneId: string;
  position: [number, number, number];
  size: [number, number];
  label: string;
  needsReview: true;
}

export interface Bridge {
  id: string;
  zoneId: string;
  position: [number, number, number];
  size: [number, number, number]; // [w, h, d]
  label: string;
  needsReview: true;
}

export type LandmarkType =
  | 'tower'
  | 'statue'
  | 'gate'
  | 'ruin'
  | 'shrine'
  | 'peak'
  | 'lighthouse'
  | 'generic';

export interface Landmark {
  id: string;
  zoneId: string;
  label: string;
  position: [number, number, number];
  landmarkType: LandmarkType;
  needsReview: true;
}

export interface OutdoorRegionDraft {
  kind: 'outdoor';
  id: string;
  title: string;
  description: string;
  theme: string;
  biomeType: string;
  recommendedLevel: number;
  contentStatus: GeneratedContentStatus;
  metadata: GeneratedContentMetadata;
  contentBudget: GeneratedContentBudget;
  zones: GeneratedZoneDraft[];
  terrainPatches: GeneratedTerrainPatch[];
  elevationAreas: ElevationArea[];
  roads: RoadPath[];
  paths: RoadPath[];
  waterAreas: WaterArea[];
  bridges: Bridge[];
  landmarks: Landmark[];
  decorations: GeneratedDecorationDraft[];
  npcs: GeneratedNPCDraft[];
  yokaiSpawns: GeneratedYokaiSpawnRule[];
  randomEventTriggers: GeneratedRandomEventDraft[];
  explorationPoints: GeneratedExplorationPointDraft[];
  travelGates: GeneratedTravelGateDraft[];
  mapMarkers: GeneratedMapMarkerDraft[];
  bossGates: GeneratedBossDraft[];
  validationReport: ValidationReport | null;
}

export const OUTDOOR_BIOMES: OutdoorBiome[] = [
  'campus', 'city', 'shoppingStreet', 'residential', 'forest', 'mountain',
  'coast', 'ocean', 'port', 'airport', 'sky', 'underground', 'yokaiRealm',
];

// Outdoor generation minimums (enforced by the frontend validator).
export const OUTDOOR_MIN = {
  landmarks: 3,
  explorationPoints: 5,
  yokaiSpawns: 3,
  randomEvents: 2,
  travelGates: 1,
} as const;
