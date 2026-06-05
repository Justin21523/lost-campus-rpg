// ── Status ────────────────────────────────────────────────────────────────────
export type GeneratedContentStatus =
  | 'draft'
  | 'validated'
  | 'rejected'
  | 'approved'
  | 'applied';

// ── Metadata ──────────────────────────────────────────────────────────────────
export interface GeneratedContentMetadata {
  generatedBy: string;
  modelName: string;
  promptVersion: string;
  generatedAt: string; // ISO 8601
  source: 'llm' | 'manual';
  needsReview: true;
  safetyNotes: string[];
  designIntent: string;
}

// ── Content Budget ────────────────────────────────────────────────────────────
export interface GeneratedContentBudget {
  maxZones: number;
  maxBuildings: number;
  maxRooms: number;
  maxDecorations: number;
  maxNPCs: number;
  maxYokaiSpawns: number;
  maxExplorationPoints: number;
  maxRandomEvents: number;
  maxQuests: number;
  maxBosses: number;
  maxTravelGates: number;
}

export const DEFAULT_CONTENT_BUDGET: GeneratedContentBudget = {
  maxZones: 5,
  maxBuildings: 20,
  maxRooms: 40,
  maxDecorations: 100,
  maxNPCs: 20,
  maxYokaiSpawns: 30,
  maxExplorationPoints: 20,
  maxRandomEvents: 15,
  maxQuests: 10,
  maxBosses: 3,
  maxTravelGates: 10,
};

// ── Validation ────────────────────────────────────────────────────────────────
export type ValidationSeverity = 'error' | 'warning' | 'info';

export interface ValidationIssue {
  issueId: string;
  severity: ValidationSeverity;
  path: string;
  message: string;
  suggestedFix?: string;
}

export interface ValidationReport {
  isValid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  fixedIssues: string[];
  rejectedItems: string[];
  score: number; // 0–100
}

// ── Zone ──────────────────────────────────────────────────────────────────────
export interface GeneratedZoneBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface GeneratedZoneDraft {
  id: string;
  name: string;
  description: string;
  biomeType: string;
  bounds: GeneratedZoneBounds;
  spawnPoint: [number, number, number];
  ambientTheme?: string;
  unlockCondition?: { type: string; targetId: string };
  needsReview: true;
}

// ── Terrain ───────────────────────────────────────────────────────────────────
export type GeneratedTerrainType = 'ground' | 'water' | 'elevated' | 'cliff' | 'path';

export interface GeneratedTerrainPatch {
  id: string;
  zoneId: string;
  terrainType: GeneratedTerrainType;
  position: [number, number, number];
  size: [number, number]; // [width, depth]
  heightOffset?: number;
  material?: string; // placeholder label only — no asset paths
  needsReview: true;
}

// ── Building ──────────────────────────────────────────────────────────────────
export type GeneratedBuildingType =
  | 'school_building'
  | 'shrine'
  | 'shop'
  | 'warehouse'
  | 'outdoor_structure'
  | 'generic';

export interface GeneratedBuildingDraft {
  id: string;
  zoneId: string;
  label: string;
  position: [number, number, number];
  size: [number, number, number]; // [w, h, d]
  buildingType: GeneratedBuildingType;
  enterable?: boolean;
  linkedRoomIds?: string[];
  needsReview: true;
}

// ── Room ──────────────────────────────────────────────────────────────────────
export type GeneratedRoomType =
  | 'classroom'
  | 'hallway'
  | 'storage'
  | 'shrine_inner'
  | 'office'
  | 'lab'
  | 'rooftop'
  | 'generic';

export interface GeneratedRoomDraft {
  id: string;
  buildingId: string;
  label: string;
  roomType: GeneratedRoomType;
  size: [number, number, number];
  linkedDecorationIds?: string[];
  needsReview: true;
}

// ── Decoration ────────────────────────────────────────────────────────────────
export interface GeneratedDecorationDraft {
  id: string;
  zoneId: string;
  label: string;
  position: [number, number, number];
  propType: string; // e.g. 'bench', 'lamp', 'shrine_gate'
  interactable?: boolean;
  explorationPointId?: string;
  needsReview: true;
}

// ── NPC ───────────────────────────────────────────────────────────────────────
export interface GeneratedNPCDraft {
  id: string;
  zoneId: string;
  name: string;
  role: string;
  position: [number, number, number];
  dialogueHint?: string;
  questId?: string;
  modelStatus: 'stub' | 'placeholder';
  needsReview: true;
  llmGenerated: true;
}

// ── Yokai Spawn ───────────────────────────────────────────────────────────────
export type GeneratedYokaiTrigger =
  | 'proximity'
  | 'exploration'
  | 'quest_state'
  | 'time_of_day';

export interface GeneratedYokaiSpawnRule {
  id: string;
  zoneId: string;
  yokaiId?: string; // references existing yokai data (optional)
  yokaiNameHint: string; // LLM creative name hint for new yokai stubs
  isLLMCreated: boolean;
  verificationStatus: 'Speculative'; // always Speculative for LLM-created
  spawnWeight: number; // 0..1
  position?: [number, number, number];
  triggerType: GeneratedYokaiTrigger;
  requiredTimeOfDay?: string;
  needsReview: true;
  llmGenerated: true;
}

// ── Exploration Point ─────────────────────────────────────────────────────────
export interface GeneratedExplorationPointDraft {
  id: string;
  zoneId: string;
  label: string;
  position: [number, number, number];
  hint?: string;
  rewardType?: string; // 'item' | 'codex_clue' | 'event_trigger'
  needsReview: true;
}

// ── Random Event ──────────────────────────────────────────────────────────────
export type GeneratedEventTriggerKind =
  | 'zoneEnter'
  | 'explorationPoint'
  | 'proximity'
  | 'time_change';

export interface GeneratedRandomEventDraft {
  id: string;
  zoneId: string;
  title: string;
  description: string;
  eventType: string;
  triggerKind: GeneratedEventTriggerKind;
  probability: number; // 0..1
  position?: [number, number, number];
  radius?: number;
  onceOnly?: boolean;
  needsReview: true;
}

// ── Quest ─────────────────────────────────────────────────────────────────────
export interface GeneratedObjectiveDraft {
  type: string; // must be in OBJECTIVE_TYPE_WHITELIST in worldPackValidator
  description: string;
  targetId?: string;
}

export interface GeneratedQuestDraft {
  id: string;
  title: string;
  description: string;
  category: string;
  startingNPCId?: string;
  objectives: GeneratedObjectiveDraft[];
  rewards: string[];
  needsReview: true;
}

// ── Boss ──────────────────────────────────────────────────────────────────────
export interface GeneratedBossDraft {
  id: string;
  zoneId: string;
  bossName: string;
  bossHint: string;
  requiredPrepTaskIds?: string[];
  needsReview: true;
  llmGenerated: true;
}

// ── Travel Gate ───────────────────────────────────────────────────────────────
export interface GeneratedTravelGateDraft {
  id: string;
  fromZoneId: string;
  toZoneId: string;
  position: [number, number, number];
  label: string;
  unlockConditionHint?: string;
  needsReview: true;
}

// ── Map Marker ────────────────────────────────────────────────────────────────
export type GeneratedMapMarkerType =
  | 'point_of_interest'
  | 'npc'
  | 'quest'
  | 'danger'
  | 'travel_gate';

export interface GeneratedMapMarkerDraft {
  id: string;
  zoneId: string;
  label: string;
  mapPosition: { x: number; y: number };
  markerType: GeneratedMapMarkerType;
  linkedEntityId?: string;
  needsReview: true;
}

// ── Root Pack ─────────────────────────────────────────────────────────────────
export interface GeneratedWorldPackDraft {
  kind?: 'worldPack'; // Phase 53/54 discriminant (optional for back-compat)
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
  buildings: GeneratedBuildingDraft[];
  rooms: GeneratedRoomDraft[];
  decorations: GeneratedDecorationDraft[];
  npcs: GeneratedNPCDraft[];
  yokaiSpawns: GeneratedYokaiSpawnRule[];
  explorationPoints: GeneratedExplorationPointDraft[];
  randomEventTriggers: GeneratedRandomEventDraft[];
  questDrafts: GeneratedQuestDraft[];
  bossDrafts: GeneratedBossDraft[];
  travelGates: GeneratedTravelGateDraft[];
  mapMarkers: GeneratedMapMarkerDraft[];
  validationReport: ValidationReport | null;
}

// ── Phase 53/54: discriminated union over all generated draft kinds ───────────
// (IndoorLevelDraft / OutdoorRegionDraft are declared in their own modules and
//  re-exported into the union via module augmentation-free direct import.)
export type GeneratedContentKind = 'worldPack' | 'indoor' | 'outdoor';

/** Fields every generated draft shares — enough for the store/UI lifecycle. */
export interface GeneratedDraftCommon {
  kind?: GeneratedContentKind;
  id: string;
  title: string;
  description: string;
  biomeType: string;
  recommendedLevel: number;
  contentStatus: GeneratedContentStatus;
  metadata: GeneratedContentMetadata;
  validationReport: ValidationReport | null;
}
