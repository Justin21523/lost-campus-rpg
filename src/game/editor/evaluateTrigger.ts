import type { EditorTrigger } from '../../types/editorTrigger';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useQuestStore } from '../../stores/questStore';
import { useFlagStore } from '../../stores/flagStore';

// Phase 91 — whether a trigger can fire right now: required quest completed / item held /
// world flag set, not already used (onceOnly), and past its cooldown. Shared by the
// renderer (debug), the inspector preview, and the dispatcher's gating.
export function evaluateTrigger(t: EditorTrigger): { active: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const store = useEditorTriggerStore.getState();

  if (t.requiredQuestId && useQuestStore.getState().getQuestById(t.requiredQuestId)?.status !== 'Completed') {
    reasons.push(`Requires completing quest ${t.requiredQuestId}`);
  }
  if (t.requiredItemId && !useInventoryStore.getState().hasItem(t.requiredItemId)) {
    reasons.push(`Requires item ${t.requiredItemId}`);
  }
  if (t.requiredWorldFlag && !useFlagStore.getState().hasFlag(t.requiredWorldFlag)) {
    reasons.push(`Requires flag ${t.requiredWorldFlag}`);
  }
  if (t.onceOnly && store.firedOnce[t.id]) {
    reasons.push('Already fired (onceOnly)');
  }
  if (t.cooldownSeconds && t.cooldownSeconds > 0) {
    const last = store.lastFiredAt[t.id];
    if (last !== undefined && Date.now() - last < t.cooldownSeconds * 1000) {
      reasons.push(`On cooldown (${t.cooldownSeconds}s)`);
    }
  }

  return { active: reasons.length === 0, reasons };
}
