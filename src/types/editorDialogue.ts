import type { DialogueEffect, DialogueCondition, DialogueEmotion } from './dialogue';

// Phase 101 — editor metadata for authoring dialogue effects/conditions. Keeps the
// runtime unions (in dialogue.ts) as the source of truth; these tables drive the UI and
// carry per-field kinds so the editor can coerce numbers correctly.

export type DialogueEffectType = DialogueEffect['type'];
export type DialogueConditionType = DialogueCondition['type'];

export interface MechField {
  key: string;
  label: string;
  kind: 'string' | 'number';
  optional?: boolean;
}

export const DIALOGUE_EMOTIONS: DialogueEmotion[] = [
  'neutral', 'happy', 'sad', 'angry', 'surprised', 'worried', 'thinking', 'excited',
];

export const DIALOGUE_EFFECT_TYPES: DialogueEffectType[] = [
  'startQuest', 'completeQuest', 'updateObjective', 'completeObjective',
  'addItem', 'giveItem', 'discoverYokai', 'increaseFriendship', 'setWorldFlag',
  'openShop', 'startActivity', 'startBattle', 'closeDialogue',
  // Phase 6d (POLI port)
  'startIncident', 'unlockTool', 'setForm', 'setActiveCharacter',
  // Phase 6f (POLI port)
  'spawnRandomIncident',
];

export const DIALOGUE_CONDITION_TYPES: DialogueConditionType[] = [
  'hasItem', 'questInProgress', 'questCompleted', 'objectiveCompleted',
  'doorUnlocked', 'codexDiscovered', 'worldFlagSet',
  'hasYokai', 'friendshipLevel', 'playerLevel',
  // Phase 6d (POLI port)
  'toolUnlocked', 'activeCharIs', 'activeFormIs',
  // Phase 10d
  'timeOfDay', 'weather',
];

export const EFFECT_FIELDS: Record<DialogueEffectType, MechField[]> = {
  startQuest: [{ key: 'questId', label: 'questId', kind: 'string' }],
  completeQuest: [{ key: 'questId', label: 'questId', kind: 'string' }],
  updateObjective: [{ key: 'questId', label: 'questId', kind: 'string' }, { key: 'objectiveId', label: 'objectiveId', kind: 'string' }],
  completeObjective: [{ key: 'questId', label: 'questId', kind: 'string' }, { key: 'objectiveId', label: 'objectiveId', kind: 'string' }],
  addItem: [{ key: 'itemId', label: 'itemId', kind: 'string' }, { key: 'quantity', label: 'quantity', kind: 'number', optional: true }],
  giveItem: [{ key: 'itemId', label: 'itemId', kind: 'string' }, { key: 'quantity', label: 'quantity', kind: 'number', optional: true }],
  discoverYokai: [{ key: 'yokaiId', label: 'yokaiId', kind: 'string' }],
  increaseFriendship: [{ key: 'yokaiId', label: 'yokaiId', kind: 'string' }, { key: 'amount', label: 'amount', kind: 'number', optional: true }],
  setWorldFlag: [{ key: 'flag', label: 'flag', kind: 'string' }],
  openShop: [{ key: 'shopId', label: 'shopId', kind: 'string', optional: true }],
  startActivity: [{ key: 'activityId', label: 'activityId', kind: 'string' }],
  startBattle: [{ key: 'enemyId', label: 'enemyId', kind: 'string' }],
  closeDialogue: [],
  // Phase 6d (POLI port)
  startIncident: [{ key: 'incidentId', label: 'scenarioId', kind: 'string' }],
  spawnRandomIncident: [],
  unlockTool: [{ key: 'toolId', label: 'toolId', kind: 'string' }],
  setForm: [{ key: 'form', label: 'form (vehicle/robot)', kind: 'string' }],
  setActiveCharacter: [{ key: 'charId', label: 'charId', kind: 'string' }],
};

export const COND_FIELDS: Record<DialogueConditionType, MechField[]> = {
  hasItem: [{ key: 'targetId', label: 'itemId', kind: 'string' }],
  questInProgress: [{ key: 'targetId', label: 'questId', kind: 'string' }],
  questCompleted: [{ key: 'targetId', label: 'questId', kind: 'string' }],
  objectiveCompleted: [{ key: 'questId', label: 'questId', kind: 'string' }, { key: 'objectiveId', label: 'objectiveId', kind: 'string' }],
  doorUnlocked: [{ key: 'doorId', label: 'doorId', kind: 'string' }],
  codexDiscovered: [{ key: 'yokaiId', label: 'yokaiId', kind: 'string' }],
  worldFlagSet: [{ key: 'flag', label: 'flag', kind: 'string' }],
  hasYokai: [{ key: 'yokaiId', label: 'yokaiId', kind: 'string' }],
  friendshipLevel: [{ key: 'yokaiId', label: 'yokaiId', kind: 'string' }, { key: 'level', label: 'level', kind: 'number' }],
  playerLevel: [{ key: 'level', label: 'level', kind: 'number' }],
  // Phase 6d (POLI port)
  toolUnlocked: [{ key: 'toolId', label: 'toolId', kind: 'string' }],
  activeCharIs: [{ key: 'charId', label: 'charId', kind: 'string' }],
  activeFormIs: [{ key: 'form', label: 'form (vehicle/robot)', kind: 'string' }],
  // Phase 10d
  timeOfDay: [{ key: 'phase', label: 'phase (dawn/day/evening/night)', kind: 'string' }],
  weather: [{ key: 'weather', label: 'weather (clear/cloudy/rain/…)', kind: 'string' }],
};

// Build a typed object from string/number field inputs (coerces number fields).
export function buildMech<T extends Record<string, unknown>>(type: string, fields: MechField[], raw: Record<string, string>): T {
  const out: Record<string, unknown> = { type };
  for (const f of fields) {
    const v = raw[f.key];
    if (v === undefined || v === '') {
      if (!f.optional) out[f.key] = f.kind === 'number' ? 0 : '';
      continue;
    }
    out[f.key] = f.kind === 'number' ? (parseFloat(v) || 0) : v;
  }
  return out as T;
}
