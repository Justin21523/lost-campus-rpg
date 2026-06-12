import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { getDialogueTree } from './dialogueRegistry';
import { evaluateCondition } from '../evaluateCondition';

// Phase 6c (POLI port) — pick which dialogue tree an NPC plays on interact. An editor NPC may own several
// trees (dialogueTreeIds, priority order); the FIRST whose tree-level `condition` passes is chosen (no
// condition = always eligible). Falls back to the NPC's single dialogueTreeId (back-compat). Lives in the
// game layer so it can use evaluateCondition (which the stores can't import without a cycle).
export function pickNpcDialogueTreeId(npcId: string, fallbackTreeId: string | null | undefined): string | null {
  const enpc = useEditorNpcStore.getState().addedNpcs.find((n) => n.id === npcId);
  const candidates = (enpc?.dialogueTreeIds && enpc.dialogueTreeIds.length > 0)
    ? enpc.dialogueTreeIds
    : (fallbackTreeId ? [fallbackTreeId] : []);
  for (const id of candidates) {
    const tree = getDialogueTree(id);
    if (!tree) continue;
    if (!tree.condition || evaluateCondition(tree.condition)) return id;
  }
  return fallbackTreeId ?? null;
}
