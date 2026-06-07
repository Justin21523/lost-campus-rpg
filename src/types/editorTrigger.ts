import type { DialogueEffect } from './dialogue';
import type { QuestStatus } from './quest';

// Phase 91 / Phase 100 — an Editor-authored world trigger. One unified data shape covers all
// trigger kinds; behavior is dispatched by `triggerType` in fireEditorTrigger (reusing existing
// runtime actions). Per-type settings live in optional nested config objects (Phase 100); legacy
// flat fields are kept and read as a fallback so old triggers keep working. Persisted to its own
// store; never writes source files.
export type EditorTriggerType =
  | 'interactionPoint'
  | 'explorationPoint'
  | 'travelGate'
  | 'zoneGate'
  | 'randomEventTrigger'
  | 'activityTrigger'
  | 'battleTrigger'
  | 'bossGate'
  | 'hiddenYokaiTrigger'
  | 'questBoard'
  | 'restPoint'        // Phase 100
  | 'itemPickup'       // Phase 100
  | 'dialogueTrigger'; // Phase 100

export type EditorTriggerDisplayMode = 'box' | 'marker' | 'debug';

export const EDITOR_TRIGGER_TYPES: EditorTriggerType[] = [
  'travelGate', 'zoneGate', 'explorationPoint', 'interactionPoint', 'randomEventTrigger',
  'battleTrigger', 'bossGate', 'activityTrigger', 'hiddenYokaiTrigger', 'questBoard',
  'restPoint', 'itemPickup', 'dialogueTrigger',
];

// ── Per-type nested config (Phase 100) ──────────────────────────────────────
export type GateStyle = 'door' | 'portal' | 'stairs' | 'arch' | 'plain';

export interface TravelGateConfig {
  targetAreaId?: string;
  targetSpawnPointId?: string;
  targetPosition?: [number, number, number];
  label?: string;
  isLocked?: boolean;
  lockedMessage?: string;
  unlockQuestId?: string;
  unlockWorldFlag?: string;
  showOnMap?: boolean;
  gateStyle?: GateStyle;
  // Phase 101 — a toll: consume an item to pass (runtime-enforced).
  costItemId?: string;
  costQuantity?: number;
  confirmPrompt?: string;       // shown before travelling (metadata)
}

export interface ExplorationPointConfig {
  discoveryText?: string;
  rewardItemIds?: string[];
  relatedYokaiIds?: string[];
  relatedQuestIds?: string[];
  possibleEventIds?: string[];
  consumeOnUse?: boolean;
  // Phase 101 — extra grants on discovery (runtime-enforced).
  expReward?: number;
  friendshipYokaiId?: string;
  friendshipAmount?: number;
  setWorldFlags?: string[];
}

export interface RandomEventTriggerConfig {
  eventPoolIds?: string[];
  probability?: number;        // 0..1
  cooldownSeconds?: number;
  onceOnly?: boolean;
  timeCondition?: string;      // 'any' | 'day' | 'night' | …
  requiredWorldFlags?: string[];
}

export interface BattleTriggerConfig {
  encounterId?: string;
  enemyYokaiIds?: string[];
  recommendedLevel?: number;
  battleIntroDialogueId?: string;
  canRepeat?: boolean;
  ambush?: boolean;             // Phase 101 — enemy gets the first turn (metadata)
  victoryWorldFlag?: string;    // Phase 101 — flag to set on victory (metadata)
}

export interface ActivityTriggerConfig {
  activityId?: string;
  activityType?: string;
  activityArenaId?: string;
  recommendedLevel?: number;
  showPreviewBeforeStart?: boolean;
  rewardItemIds?: string[];     // Phase 101 — bonus items on completion (metadata)
}

// Simple configs for the new Phase 100 trigger types.
export interface ItemPickupConfig { itemId?: string; quantity?: number; pickupMessage?: string }
export interface DialogueTriggerConfig { dialogueId?: string; startNodeId?: string; onceOnly?: boolean }
export interface RestPointConfig { healAmount?: number; message?: string; saveAfterRest?: boolean; cureStatus?: boolean }

export interface EditorTrigger {
  id: string;
  code?: string;              // human-readable, unique within the store (Phase 100)
  triggerType: EditorTriggerType;
  displayName?: string;       // Phase 100 — shown on the debug label / list
  description?: string;
  zoneId: string;
  position: [number, number, number];
  rotation?: [number, number, number]; // Phase 100
  scale?: number;                       // Phase 100
  size: [number, number, number];
  interactionLabel: string;
  color?: string;
  // Phase 102 — optional 3D model shown at the trigger (instead of just the box/marker).
  displayModelAssetId?: string;
  displayModelAnimation?: string;
  isEnabled?: boolean;          // Phase 100 — default true; false = never fires, hidden in play
  isVisibleInPlayMode?: boolean; // Phase 100 — default true
  tags?: string[];

  // conditions
  requiredQuestId?: string;
  requiredQuestStatus?: QuestStatus; // Phase 100 — default 'Completed'
  requiredItemId?: string;
  requiredWorldFlag?: string;
  requiredPlayerLevel?: number;       // Phase 100
  onceOnly?: boolean;
  cooldownSeconds?: number;

  // Phase 101 — common on-fire grants/effects, applied for ANY trigger type when it fires
  // (after the type-specific behaviour). Lets any trigger hand out items / exp / flags /
  // dialogue without bespoke config.
  grantItemIds?: string[];
  grantExp?: number;
  setWorldFlags?: string[];
  playDialogueId?: string;

  // ── Phase 100 nested config (preferred) ──
  travelGate?: TravelGateConfig;
  exploration?: ExplorationPointConfig;
  randomEvent?: RandomEventTriggerConfig;
  battle?: BattleTriggerConfig;
  activity?: ActivityTriggerConfig;
  itemPickup?: ItemPickupConfig;
  dialogue?: DialogueTriggerConfig;
  restPoint?: RestPointConfig;

  // ── Legacy flat fields (kept for backward compatibility / fallback) ──
  targetAreaId?: string;
  encounterId?: string;
  activityId?: string;
  eventPoolIds?: string[];
  yokaiId?: string;
  level?: number;
  discoveryText?: string;
  onInteractEffects?: DialogueEffect[];
}

// Triggers that fire on contact (no E press); the rest are proximity + E.
export const CONTACT_TRIGGER_TYPES: ReadonlySet<EditorTriggerType> = new Set<EditorTriggerType>([
  'battleTrigger', 'randomEventTrigger', 'hiddenYokaiTrigger',
]);

export const TRIGGER_COLOR: Record<EditorTriggerType, string> = {
  travelGate: '#3b82f6',        // blue
  zoneGate: '#22d3ee',          // cyan
  explorationPoint: '#fbbf24',  // gold
  interactionPoint: '#38bdf8',
  randomEventTrigger: '#a855f7', // purple
  activityTrigger: '#34d399',    // green
  battleTrigger: '#ef4444',      // red
  bossGate: '#b91c1c',           // dark red
  hiddenYokaiTrigger: '#f0abfc', // translucent pink (alpha applied in renderer)
  questBoard: '#facc15',         // yellow
  restPoint: '#86efac',          // light green
  itemPickup: '#f472b6',         // pink
  dialogueTrigger: '#60a5fa',    // light blue
};

// Friendly labels for the palette / UI.
export const TRIGGER_TYPE_LABEL: Record<EditorTriggerType, string> = {
  travelGate: 'Travel Gate', zoneGate: 'Zone Gate', explorationPoint: 'Exploration Point',
  interactionPoint: 'Interaction Point', randomEventTrigger: 'Random Event', activityTrigger: 'Activity Trigger',
  battleTrigger: 'Battle Trigger', bossGate: 'Boss Gate', hiddenYokaiTrigger: 'Hidden Yokai',
  questBoard: 'Quest Board', restPoint: 'Rest Point', itemPickup: 'Item Pickup', dialogueTrigger: 'Dialogue Trigger',
};

let codeSeq = 0;
function makeCode(triggerType: EditorTriggerType): string {
  codeSeq += 1;
  return `TRIG_${triggerType.toUpperCase()}_${Date.now().toString(36).slice(-4)}${codeSeq}`;
}

export function createDefaultTrigger(
  id: string,
  zoneId: string,
  triggerType: EditorTriggerType,
  position: [number, number, number],
): EditorTrigger {
  const base: EditorTrigger = {
    id,
    code: makeCode(triggerType),
    triggerType,
    displayName: TRIGGER_TYPE_LABEL[triggerType],
    zoneId,
    position,
    rotation: [0, 0, 0],
    scale: 1,
    size: [3, 3, 3],
    interactionLabel: triggerType === 'travelGate' || triggerType === 'zoneGate' ? 'Travel' : 'Interact',
    color: TRIGGER_COLOR[triggerType],
    isEnabled: true,
    isVisibleInPlayMode: true,
    onceOnly: triggerType === 'itemPickup',
    cooldownSeconds: 0,
    level: 5,
  };
  // Seed a sensible nested config per type.
  switch (triggerType) {
    case 'travelGate':
    case 'zoneGate': base.travelGate = { showOnMap: true, gateStyle: triggerType === 'travelGate' ? 'portal' : 'arch' }; break;
    case 'explorationPoint': base.exploration = { consumeOnUse: false }; break;
    case 'randomEventTrigger': base.randomEvent = { probability: 1, eventPoolIds: [] }; break;
    case 'battleTrigger':
    case 'bossGate': base.battle = { recommendedLevel: 5, canRepeat: triggerType === 'battleTrigger' }; break;
    case 'activityTrigger': base.activity = { showPreviewBeforeStart: true }; break;
    case 'itemPickup': base.itemPickup = { quantity: 1 }; break;
    case 'dialogueTrigger': base.dialogue = {}; break;
    case 'restPoint': base.restPoint = { message: 'You rest and recover.' }; break;
  }
  return base;
}

// ── Merge accessors (Phase 100): nested config ⊕ legacy flat fallback ───────
export const gateConfig = (t: EditorTrigger): TravelGateConfig => ({
  ...t.travelGate,
  targetAreaId: t.travelGate?.targetAreaId ?? t.targetAreaId,
});
export const explorationConfig = (t: EditorTrigger): ExplorationPointConfig => ({
  ...t.exploration,
  discoveryText: t.exploration?.discoveryText ?? t.discoveryText,
});
export const randomEventConfig = (t: EditorTrigger): RandomEventTriggerConfig => ({
  ...t.randomEvent,
  eventPoolIds: t.randomEvent?.eventPoolIds ?? t.eventPoolIds,
});
export const battleConfig = (t: EditorTrigger): BattleTriggerConfig => ({
  ...t.battle,
  encounterId: t.battle?.encounterId ?? t.encounterId,
  recommendedLevel: t.battle?.recommendedLevel ?? t.level,
});
export const activityConfig = (t: EditorTrigger): ActivityTriggerConfig => ({
  ...t.activity,
  activityId: t.activity?.activityId ?? t.activityId,
});
export const itemPickupConfig = (t: EditorTrigger): ItemPickupConfig => ({ quantity: 1, ...t.itemPickup });
export const dialogueConfig = (t: EditorTrigger): DialogueTriggerConfig => ({ ...t.dialogue });
export const restPointConfig = (t: EditorTrigger): RestPointConfig => ({ ...t.restPoint });
