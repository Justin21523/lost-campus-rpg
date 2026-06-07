import type { EditorTrigger } from '../../types/editorTrigger';
import { EDITOR_TRIGGER_TYPES, gateConfig, battleConfig, activityConfig } from '../../types/editorTrigger';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { useQuestStore } from '../../stores/questStore';
import { SEED_AREAS } from '../../data/areas';
import { getGeneratedAreas } from '../generation/runtime/generatedRuntime';

// Phase 100 — validate an editor trigger. Pure (takes a context) so the inspector can call it per
// trigger and a batch helper can validate the whole store. Returns human-readable errors; the UI
// shows them in a banner and the export can warn (but does not block) on them.
export interface TriggerValidationContext {
  allTriggers: EditorTrigger[];
  knownAreaIds: Set<string>;
  knownQuestIds: Set<string>;
}

const COORD_LIMIT = 5000;

export function validateTrigger(t: EditorTrigger, ctx: TriggerValidationContext): { ok: boolean; errors: string[] } {
  const errors: string[] = [];

  // (3) triggerType must be a valid enum value
  if (!EDITOR_TRIGGER_TYPES.includes(t.triggerType)) errors.push(`Unknown triggerType "${t.triggerType}"`);

  // (1) code must be unique across triggers
  if (t.code) {
    const dupes = ctx.allTriggers.filter((o) => o.code === t.code);
    if (dupes.length > 1) errors.push(`Duplicate code "${t.code}"`);
  }

  const isGate = t.triggerType === 'travelGate' || t.triggerType === 'zoneGate';
  if (isGate) {
    const g = gateConfig(t);
    // (6) travelGate must have a target area
    if (!g.targetAreaId) errors.push('Gate is missing targetAreaId');
    // (2) target area must exist
    else if (!ctx.knownAreaIds.has(g.targetAreaId)) errors.push(`targetAreaId "${g.targetAreaId}" does not exist`);
  }

  // (4) battle needs an encounter or enemy list
  if (t.triggerType === 'battleTrigger' || t.triggerType === 'bossGate') {
    const b = battleConfig(t);
    if (!b.encounterId && !(b.enemyYokaiIds && b.enemyYokaiIds.length)) errors.push('Battle needs encounterId or enemyYokaiIds');
  }

  // (5) activity needs an id or type
  if (t.triggerType === 'activityTrigger') {
    const a = activityConfig(t);
    if (!a.activityId && !a.activityType) errors.push('Activity needs activityId or activityType');
  }

  if (t.triggerType === 'itemPickup' && !t.itemPickup?.itemId) errors.push('Item Pickup needs itemId');
  if (t.triggerType === 'dialogueTrigger' && !t.dialogue?.dialogueId) errors.push('Dialogue Trigger needs dialogueId');
  if (t.triggerType === 'hiddenYokaiTrigger' && !t.yokaiId) errors.push('Hidden Yokai needs a yokaiId');

  // (7) requiredQuestId (if set) must exist
  if (t.requiredQuestId && !ctx.knownQuestIds.has(t.requiredQuestId)) errors.push(`requiredQuestId "${t.requiredQuestId}" does not exist`);

  // (8) position in a sane range
  if (t.position.some((c) => !Number.isFinite(c) || Math.abs(c) > COORD_LIMIT)) errors.push('Position out of range');

  // (9) scale / size components must be > 0
  if ((t.scale ?? 1) <= 0) errors.push('Scale must be > 0');
  if (t.size.some((c) => c <= 0)) errors.push('Size components must be > 0');

  // (10) onceOnly needs an id to record state (always present, so this is a guard)
  if (t.onceOnly && !t.id) errors.push('onceOnly trigger needs an id');

  return { ok: errors.length === 0, errors };
}

function buildContext(): TriggerValidationContext {
  const knownAreaIds = new Set<string>([...SEED_AREAS.map((a) => a.id), ...getGeneratedAreas().map((a) => a.id)]);
  const knownQuestIds = new Set<string>(Object.keys(useQuestStore.getState().quests));
  return { allTriggers: useEditorTriggerStore.getState().triggers, knownAreaIds, knownQuestIds };
}

// Convenience: validate one trigger against the live stores.
export function validateTriggerLive(t: EditorTrigger): { ok: boolean; errors: string[] } {
  return validateTrigger(t, buildContext());
}

// Validate every trigger in the store; returns a map of id → errors (only invalid ones).
export function validateAllTriggers(): Record<string, string[]> {
  const ctx = buildContext();
  const out: Record<string, string[]> = {};
  for (const t of ctx.allTriggers) {
    const r = validateTrigger(t, ctx);
    if (!r.ok) out[t.id] = r.errors;
  }
  return out;
}
