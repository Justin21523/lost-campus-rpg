import type { DialogueEffect } from './dialogue';

// Phase 91 — an Editor-authored world trigger. One unified data shape covers all trigger
// kinds; behavior is dispatched by `triggerType` in fireEditorTrigger (reusing existing
// runtime actions). Persisted to its own store; never writes source files.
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
  | 'questBoard';

export type EditorTriggerDisplayMode = 'box' | 'marker' | 'debug';

export interface EditorTrigger {
  id: string;
  triggerType: EditorTriggerType;
  zoneId: string;
  position: [number, number, number];
  size: [number, number, number];
  interactionLabel: string;
  targetAreaId?: string;      // travel/zone gate
  encounterId?: string;       // battle/boss enemy id
  activityId?: string;        // activity trigger
  eventPoolIds?: string[];    // random event rule ids
  yokaiId?: string;           // hidden yokai (codex unlock)
  requiredQuestId?: string;
  requiredItemId?: string;
  requiredWorldFlag?: string;
  onceOnly?: boolean;
  cooldownSeconds?: number;
  level?: number;             // battle/boss level
  color?: string;
  discoveryText?: string;
  onInteractEffects?: DialogueEffect[];
}

// Triggers that fire on contact (no E press); the rest are proximity + E.
export const CONTACT_TRIGGER_TYPES: ReadonlySet<EditorTriggerType> = new Set<EditorTriggerType>([
  'battleTrigger', 'randomEventTrigger', 'hiddenYokaiTrigger',
]);

export const TRIGGER_COLOR: Record<EditorTriggerType, string> = {
  interactionPoint: '#38bdf8',
  explorationPoint: '#22d3ee',
  travelGate: '#a855f7',
  zoneGate: '#8b5cf6',
  randomEventTrigger: '#fbbf24',
  activityTrigger: '#34d399',
  battleTrigger: '#ef4444',
  bossGate: '#b91c1c',
  hiddenYokaiTrigger: '#e879f9',
  questBoard: '#f59e0b',
};

export function createDefaultTrigger(
  id: string,
  zoneId: string,
  triggerType: EditorTriggerType,
  position: [number, number, number],
): EditorTrigger {
  return {
    id,
    triggerType,
    zoneId,
    position,
    size: [3, 3, 3],
    interactionLabel: triggerType === 'travelGate' || triggerType === 'zoneGate' ? 'Travel' : 'Interact',
    color: TRIGGER_COLOR[triggerType],
    onceOnly: false,
    cooldownSeconds: 0,
    level: 5,
  };
}
