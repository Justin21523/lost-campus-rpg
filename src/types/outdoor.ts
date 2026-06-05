import type { BiomeType } from './environment';
import type { DecorationDef, ExplorationPointDef, RandomEventDef } from './worldContent';
import type { EncounterPlacementDef } from './areaDef';

// Phase 25 — Outdoor terrain & biome system.
// An OutdoorZone is authored greybox terrain attached to an entryAreaId (mirrors
// Phase 24's InteriorScene). All positions are world coordinates. Terrain/water
// are visual-only (no collider); only elevation platforms and bridges collide.

export interface PathNode {
  id: string;
  position: [number, number, number];
}

export interface RoadSegment {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  width?: number; // >= 5
  color?: string;
}

export interface RoadNetwork {
  nodes: PathNode[];
  segments: RoadSegment[];
}

export type TerrainSurface = 'grass' | 'plaza' | 'stone_path' | 'sand' | 'dirt' | 'water_edge';

export interface TerrainPatch {
  id: string;
  surface: TerrainSurface;
  center: [number, number, number];
  size: [number, number]; // [width, depth]
  color?: string;
}

export interface ElevationArea {
  id: string;
  center: [number, number, number];
  size: [number, number]; // [width, depth]
  height: number;         // platform top height above center.y
  color?: string;
  ramp?: { side: 'north' | 'south' | 'east' | 'west'; length: number };
}

export interface WaterArea {
  id: string;
  center: [number, number, number];
  size: [number, number];
  color?: string;
}

export interface Bridge {
  id: string;
  center: [number, number, number];
  size: [number, number, number]; // [width, thickness, length]
  axis?: 'x' | 'z';
  color?: string;
}

export interface Landmark {
  id: string;
  kind: 'torii' | 'tower' | 'statue' | 'sign' | 'gate_arch' | 'lighthouse';
  position: [number, number, number];
  label?: string;
  color?: string;
  scale?: number;
}

export type OutdoorDecoration = DecorationDef;
export type OutdoorExplorationPoint = ExplorationPointDef;

export interface OutdoorSpawnPoint {
  id: string;
  kind: 'npc' | 'yokai';
  name: string;
  position: [number, number, number];
  color: string;
  yokaiId?: string;
  hint?: string;
}

export interface BiomeRule {
  biomeType: BiomeType;
  groundColor: string;
  terrainColors: Partial<Record<TerrainSurface, string>>;
  waterColor: string;
  roadColor: string;
}

export interface OutdoorZone {
  id: string;
  entryAreaId: string;
  displayName: string;
  biomeType: BiomeType;
  size: [number, number]; // overall footprint (>= 80x80)
  themeId?: string;
  terrainPatches: TerrainPatch[];
  elevationAreas: ElevationArea[];
  water: WaterArea[];
  bridges: Bridge[];
  roads: RoadNetwork;
  landmarks: Landmark[];
  decorations: OutdoorDecoration[];
  explorationPoints: OutdoorExplorationPoint[];
  spawnPoints: OutdoorSpawnPoint[];
  hostileEncounters: EncounterPlacementDef[];
  randomEvents: RandomEventDef[];
}
