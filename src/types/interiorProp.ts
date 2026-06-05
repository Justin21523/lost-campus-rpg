// Phase 28 — data-driven interior prop system.
// Props are detail/clutter placeholders (desks, shelves, counters, crates…) that
// fill out the large interiors/zones. They are generated from data via helper
// functions (see src/data/interiorProps.ts), not hand-written meshes.

export type PropType =
  | 'desk'
  | 'chair'
  | 'table'
  | 'bookshelf'
  | 'locker'
  | 'cabinet'
  | 'counter'
  | 'vendingMachine'
  | 'noticeBoard'
  | 'blackboard'
  | 'lamp'
  | 'plant'
  | 'crate'
  | 'boxStack'
  | 'sofa'
  | 'bench'
  | 'sign'
  | 'rug'
  | 'pillar'
  | 'railing'
  | 'windowPlaceholder'
  | 'doorFrame'
  | 'stairRail'
  | 'bookshelfWall'
  | 'archiveShelf'
  | 'cafeteriaTable'
  | 'airportCounter'
  | 'portCargoCrate';

export interface InteriorProp {
  id: string;
  propType: PropType;
  zoneId: string;                       // = entry areaId where this prop renders
  buildingId?: string;
  floorIndex?: number;
  roomId?: string;
  position: [number, number, number];   // world coordinates (incl. floor Y)
  rotation?: [number, number, number];  // Euler XYZ radians
  scale?: number;
  themeId?: string;                     // overrides the area theme used for material
  isInteractable?: boolean;
  interactionId?: string;               // exploration-point id to trigger on E
  blocksMovement?: boolean;             // adds a collider
  debugLabel?: string;
}
