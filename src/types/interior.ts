import type { DecorationDef, ExplorationPointDef } from './worldContent';
import type { EncounterPlacementDef } from './areaDef';

// Phase 24 — Large indoor scene system.
// Interiors render multiple stacked floors inside a single area (entryAreaId),
// connected by ramped stairwells with floor openings. All positions are WORLD
// coordinates including the floor height on Y (floor 1 = 0, floor 2 = floorHeight).

export type RoomType =
  | 'lobby'
  | 'classroom'
  | 'libraryReadingRoom'
  | 'archiveRoom'
  | 'office'
  | 'nurseRoom'
  | 'clubRoom'
  | 'cafeteria'
  | 'hallway'
  | 'stairwell'
  | 'storage'
  | 'rooftopAccess'
  | 'basement'
  | 'hiddenRoom';

export type WallSide = 'north' | 'south' | 'east' | 'west';

export interface InteriorEntrance {
  id: string;
  roomId: string;
  side: WallSide;       // which wall the doorway is cut into
  width?: number;       // doorway opening width (default 4)
  offset?: number;      // offset along the wall from the wall centre (default 0)
}

export type InteriorDecoration = DecorationDef & { floorIndex?: number };

export type IndoorExplorationPoint = ExplorationPointDef;

export interface IndoorNPCPlacement {
  id: string;
  name: string;
  position: [number, number, number];
  color: string;
  role?: string;
  hint?: string; // optional line shown above the placeholder
}

export interface IndoorYokaiPlacement {
  id: string;
  name: string;
  position: [number, number, number];
  color: string;
  yokaiId?: string;
  hint?: string;
}

export interface IndoorQuestMarker {
  id: string;
  title: string;
  position: [number, number, number];
  questId?: string;
  color?: string;
}

export interface InteriorRoom {
  id: string;
  buildingId: string;
  floorIndex: number;
  roomType: RoomType;
  displayName: string;
  center: [number, number, number]; // floor-level centre (y = floor base height)
  size: [number, number, number];   // [width, height, depth]
  entranceIds: string[];
  connectedRoomIds: string[];
  decorations?: string[];
  explorationPointIds?: string[];
  npcSpawnIds?: string[];
  yokaiSpawnIds?: string[];
  questMarkerIds?: string[];
  themeId?: string;
  ceiling?: boolean;    // render a ceiling slab (default true; grand halls use false)
  floorHole?: boolean;  // skip the floor slab (stairwell openings)
}

export interface InteriorHallway {
  id: string;
  buildingId: string;
  floorIndex: number;
  displayName: string;
  center: [number, number, number];
  size: [number, number, number]; // long, thin; width >= 6
  themeId?: string;
}

export interface Stairwell {
  id: string;
  buildingId: string;
  displayName: string;
  fromFloorIndex: number;
  toFloorIndex: number;
  center: [number, number, number]; // base centre on the lower floor
  size: [number, number, number];   // [width, riseHeight, run]
  rampAxis?: 'x' | 'z';             // axis the ramp climbs along (default 'z')
  rampDir?: 1 | -1;                 // +1 climbs toward +axis (default 1)
}

export interface FloorConnection {
  id: string;
  stairwellId: string;
  fromFloorIndex: number;
  toFloorIndex: number;
}

export interface InteriorZone {
  id: string;
  buildingId: string;
  floorIndex: number;
  displayName: string;
  roomIds: string[];
  hallwayIds?: string[];
  stairwellIds?: string[];
}

// A solid floor slab. Each floor gets one or more plates that fully cover its
// walkable footprint (leaving stairwell columns open) so the player never falls
// through gaps between room/hallway slabs.
export interface FloorPlate {
  id: string;
  center: [number, number, number]; // top surface at center.y
  size: [number, number];           // [width, depth]
}

export interface InteriorScene {
  id: string;
  buildingId: string;
  displayName: string;
  entryAreaId: string;  // interior renders when the player is in this area
  floorHeight: number;  // vertical spacing between floors
  themeId?: string;
  zones: InteriorZone[];
  floorPlates: FloorPlate[];
  rooms: InteriorRoom[];
  hallways: InteriorHallway[];
  stairwells: Stairwell[];
  entrances: InteriorEntrance[];
  decorations: InteriorDecoration[];
  explorationPoints: IndoorExplorationPoint[];
  npcPlacements: IndoorNPCPlacement[];
  yokaiPlacements: IndoorYokaiPlacement[];
  questMarkers: IndoorQuestMarker[];
  hostileEncounters: EncounterPlacementDef[];
  floorConnections: FloorConnection[];
}
