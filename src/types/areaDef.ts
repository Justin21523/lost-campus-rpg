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
  // When set, a floating quest-state indicator (!/?) appears above the NPC.
  questId?: string;
}

export interface RestPointDef {
  id: string;
  position: [number, number, number];
  label?: string;
  healPct?: number;  // fraction of maxHp to restore, default 1.0 (full heal)
}

// Ambient background NPC that wanders between waypoints — no interaction, pure atmosphere.
// modelAssetId / modelStatus mirror the YokaiRenderer stub/ready pattern for future GLB swap.
export interface PasserbyDef {
  id: string;
  color: string;
  stubShape?: 'capsule' | 'box' | 'sphere';
  scale?: number;
  waypoints: [number, number, number][];
  speed?: number;           // world-units per second, default 1.5
  pauseDuration?: number;   // seconds at each waypoint, default 1.2
  modelAssetId?: string;
  modelStatus?: 'stub' | 'ready';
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
  // Ambient wandering passersby — no interaction, pure atmosphere.
  passersby?: PasserbyDef[];
  // Rest spots: press E to fully heal the party.
  restPoints?: RestPointDef[];
}
