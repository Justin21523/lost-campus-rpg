import type {
  GeneratedContentMetadata,
  GeneratedContentBudget,
  GeneratedContentStatus,
  GeneratedDecorationDraft,
  GeneratedNPCDraft,
  GeneratedYokaiSpawnRule,
  GeneratedExplorationPointDraft,
  GeneratedRandomEventDraft,
  GeneratedQuestDraft,
  GeneratedTravelGateDraft,
  ValidationReport,
} from './generatedWorld';

// Phase 53 — LLM Indoor Level draft (multi-floor buildings).
// Walkable surface = room + hallway platforms per floor; floors are connected by
// stairwell ramps through floor openings (never a solid slab blocking the stairs).
// Shared per-entity types are reused with `zoneId` = floorId.

export interface FloorRect {
  x: number;
  z: number;
  w: number;
  d: number;
}

export interface IndoorFloor {
  id: string;
  index: number; // 0 = ground floor
  elevation: number; // world Y of this floor's walkable surface
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  label: string;
  needsReview: true;
}

export interface FloorOpening {
  id: string;
  floorId: string; // the floor that has the hole
  rect: FloorRect;
  label: string;
  needsReview: true;
}

export interface Stairwell {
  id: string;
  fromFloorId: string;
  toFloorId: string;
  position: [number, number, number]; // base of the ramp
  footprint: [number, number]; // [w, d]
  label: string;
  needsReview: true;
}

export type IndoorRoomType =
  | 'classroom'
  | 'office'
  | 'lab'
  | 'storage'
  | 'lobby'
  | 'hall'
  | 'gate'
  | 'generic';

export interface IndoorRoom {
  id: string;
  floorId: string;
  label: string;
  roomType: IndoorRoomType;
  rect: FloorRect;
  connections: string[]; // room / hallway ids
  needsReview: true;
}

export interface Hallway {
  id: string;
  floorId: string;
  label: string;
  rect: FloorRect;
  width: number; // must be >= 6
  connections: string[];
  needsReview: true;
}

export interface IndoorLockedDoor {
  id: string;
  floorId: string;
  position: [number, number, number];
  label: string;
  unlockHint?: string;
  needsReview: true;
}

export interface IndoorBossGate {
  id: string;
  floorId: string;
  position: [number, number, number];
  label: string;
  needsReview: true;
}

export interface IndoorLevelDraft {
  kind: 'indoor';
  id: string;
  title: string;
  description: string;
  buildingTheme: string;
  biomeType: string;
  recommendedLevel: number;
  contentStatus: GeneratedContentStatus;
  metadata: GeneratedContentMetadata;
  contentBudget: GeneratedContentBudget;
  floors: IndoorFloor[];
  floorOpenings: FloorOpening[];
  stairwells: Stairwell[];
  rooms: IndoorRoom[];
  hallways: Hallway[];
  decorations: GeneratedDecorationDraft[];
  lockedDoors: IndoorLockedDoor[];
  explorationPoints: GeneratedExplorationPointDraft[];
  npcs: GeneratedNPCDraft[];
  yokaiSpawns: GeneratedYokaiSpawnRule[];
  randomEvents: GeneratedRandomEventDraft[];
  questDrafts: GeneratedQuestDraft[];
  travelGates: GeneratedTravelGateDraft[];
  bossGate: IndoorBossGate | null;
  validationReport: ValidationReport | null;
}

export const MIN_ROOM_SIZE = 4; // min width/depth for a room
export const MIN_HALLWAY_WIDTH = 6;
