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
}

export interface AreaContentDef {
  areaId: string;
  floorColor: string;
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
