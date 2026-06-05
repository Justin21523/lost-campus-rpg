import { DialogueCondition, DialogueEffect } from './dialogue';
import type { RoadSegmentDef, DecorationDef, RoomDef, ExplorationPointDef, RandomEventDef } from './worldContent';

export interface NpcEntryNodeRule {
  nodeId: string;
  condition?: DialogueCondition;
}

export interface NpcPlacementDef {
  npcId: string;
  position: [number, number, number];
  color: string;
  entryNodeRules?: NpcEntryNodeRule[];
}

export interface ItemPlacementDef {
  itemId: string;
  position: [number, number, number];
  color?: string;
  onPickupEffects?: DialogueEffect[];
  onPickupUnlockYokaiId?: string;
}

export interface YokaiPlacementDef {
  yokaiId: string;
  name: string;
  position: [number, number, number];
  color: string;
  onObserveEffects?: DialogueEffect[];
  condition?: DialogueCondition; // yokai only renders/targets if condition evaluates true
}

export interface DoorPlacementDef {
  doorId: string;
  onUnlockEffects?: DialogueEffect[];
  onUnlockUnlockYokaiId?: string;
}

export interface EncounterPlacementDef {
  enemyId: string;
  position: [number, number, number];
  label: string;
}

export interface BossEncounterPlacementDef {
  bossEncounterId: string;
  position: [number, number, number];
}

export interface GatePlacementDef {
  targetAreaId: string;
  label: string;
  position: [number, number, number];
}

export interface BuildingDef {
  position: [number, number, number];
  color?: string;
  // Phase 23: themed layered building options
  footprint?: [number, number]; // [width, depth]; defaults to legacy 5x5
  height?: number;
  label?: string;
}

export interface AreaContentDef {
  areaId: string;
  floorColor?: string;            // optional; falls back to the area theme's groundColor
  areaThemeId?: string;           // optional explicit environment theme override
  groundSize?: number;            // optional ground plane size override
  buildings?: BuildingDef[];
  npcs?: NpcPlacementDef[];
  items?: ItemPlacementDef[];
  yokai?: YokaiPlacementDef[];
  doors?: DoorPlacementDef[];
  encounters?: EncounterPlacementDef[];
  bossEncounters?: BossEncounterPlacementDef[];
  gates?: GatePlacementDef[];
  // ── Phase 15 additions ────────────────────────────────────────────────────
  roads?: RoadSegmentDef[];
  decorations?: DecorationDef[];
  rooms?: RoomDef[];
  explorationPoints?: ExplorationPointDef[];
  randomEvents?: RandomEventDef[];
}
