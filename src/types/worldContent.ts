import { DialogueCondition, DialogueEffect } from './dialogue';
import { NpcEntryNodeRule } from './areaDef';

// ── Road ─────────────────────────────────────────────────────────────────────

export type RoadOrientation = 'x' | 'z'; // 'x' = runs east-west, 'z' = runs north-south

export interface RoadSegmentDef {
  id: string;
  position: [number, number, number]; // centre of segment; y should be ~0.05
  length: number;                      // along orientation axis
  width: number;                       // across orientation axis
  orientation: RoadOrientation;
  color?: string;                      // default '#1c1917'
}

// ── Decoration ───────────────────────────────────────────────────────────────

export type DecorationType =
  | 'bench'
  | 'tree'
  | 'rock'
  | 'sign'
  | 'lantern'
  | 'crate'
  | 'pillar'
  | 'bush'
  | 'fence'
  // Phase 16 additions
  | 'locker'
  | 'desk'
  | 'chair'
  | 'bookshelf'
  | 'vending_machine'
  | 'street_lamp'
  | 'torii'
  | 'stump'
  | 'trail_marker'
  | 'grass_patch'
  | 'water_patch'
  | 'footbridge'
  | 'flower_patch'
  | 'sand_patch'
  | 'dock'
  | 'boat'
  | 'field_row'
  | 'highway_lane'
  | 'highway_sign'
  | 'guardrail'
  | 'house'
  | 'shopfront'
  | 'mountain_ridge'
  // Phase 23 indoor/outdoor placeholders
  | 'plant'
  | 'notice_board'
  | 'counter'
  | 'ceiling_light'
  // Phase 24 indoor placeholder
  | 'table';

export interface DecorationDef {
  id: string;
  type: DecorationType;
  position: [number, number, number];
  rotation?: [number, number, number]; // Euler XYZ in radians
  color?: string;
  scale?: number;                      // uniform scale multiplier, default 1
  label?: string;                      // shown above signs or in debug
}

// ── Room ─────────────────────────────────────────────────────────────────────

export interface RoomDef {
  id: string;
  label: string;
  position: [number, number, number]; // centre of the room, relative to zone origin
  size: [number, number, number];     // [width, height, depth]
  color?: string;                     // wall tint, semi-transparent; default '#a5f3fc'
}

// ── Building catalog ─────────────────────────────────────────────────────────

export interface BuildingFloorDef {
  floorNumber: number;   // 1-based
  linkedAreaId: string;  // AreaContentDef that represents this floor
  label: string;
}

export interface DetailedBuildingDef {
  id: string;
  name: string;
  exteriorAreaId: string;                 // area where the building exterior sits
  exteriorPosition: [number, number, number];
  exteriorColor?: string;
  floors: BuildingFloorDef[];
}

// ── Exploration point ─────────────────────────────────────────────────────────

export interface ExplorationPointDef {
  id: string;              // doubles as the flagStore key — setFlag(id) on discovery
  label: string;           // interaction prompt text
  position: [number, number, number];
  discoveryText: string;   // displayed when the player investigates
  condition?: DialogueCondition;       // point is hidden/inactive if condition is false
  onDiscoverEffects?: DialogueEffect[];
}

// ── Random event ──────────────────────────────────────────────────────────────

export interface RandomEventDef {
  id: string;
  position: [number, number, number];
  radius: number;           // CuboidCollider half-extents (same for all axes)
  probability: number;      // 0.0–1.0; roll on proximity enter
  cooldownFlag: string;     // flagStore key; event never re-fires once this flag is set
  effectOnTrigger: DialogueEffect;
  label?: string;           // shown in debug mode only
}

// ── Map marker ────────────────────────────────────────────────────────────────

export type MapMarkerType = 'poi' | 'shop' | 'quest' | 'danger' | 'save';

export interface MapMarkerDef {
  id: string;
  areaId: string;
  label: string;
  type: MapMarkerType;
  visibleCondition?: DialogueCondition;
}

// ── Spawn rules ───────────────────────────────────────────────────────────────

export type YokaiSpawnType = 'visible' | 'hidden' | 'random' | 'quest' | 'boss' | 'event';
export type YokaiSpawnTimeCondition = 'any' | 'dawn' | 'day' | 'evening' | 'night';
export type YokaiSpawnWeatherCondition = 'any' | 'clear' | 'rain' | 'fog';
// Phase 89 — companion/questGiver added for the editor; both render as non-combat
// placeholders (only hostile/boss start a battle).
export type YokaiSpawnBehaviorType = 'friendly' | 'neutral' | 'hostile' | 'boss' | 'companion' | 'questGiver';

export interface YokaiSpawnRuleDef {
  id: string;
  yokaiId: string;
  zoneId: string;
  spawnType: YokaiSpawnType;
  name: string;
  position: [number, number, number];
  color: string;
  minPlayerLevel?: number;
  requiredQuestId?: string;
  requiredWorldFlag?: string;
  timeCondition: YokaiSpawnTimeCondition;
  weatherCondition: YokaiSpawnWeatherCondition;
  spawnChance: number;
  maxActiveCount: number;
  behaviorType: YokaiSpawnBehaviorType;
  spawnCondition?: DialogueCondition;
  onObserveEffects?: DialogueEffect[];
}

export interface NPCSpawnRuleDef {
  npcId: string;
  position: [number, number, number];
  color: string;
  spawnCondition?: DialogueCondition;
  entryNodeRules?: NpcEntryNodeRule[];
}

// ── WorldZone = AreaContentDef (alias for semantic clarity) ──────────────────
export type { AreaContentDef as WorldZone } from './areaDef';
