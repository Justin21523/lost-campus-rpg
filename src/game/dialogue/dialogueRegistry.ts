import type { DialogueTree } from '../../types/dialogue';
import { SEED_DIALOGUES } from '../../data/dialogues';
import { useEditorNpcStore } from '../../stores/editorNpcStore';

// Phase 88 — resolve a dialogue tree by id from the authored seed trees ⊕ the trees
// created in Editor Mode. Runtime LLM `tempTrees` are handled separately (checked first)
// by the dialogue store / DialogueBox, so this stays a plain function with no store→store
// cycle (editorNpcStore imports types only).
export function getDialogueTree(id: string | null | undefined): DialogueTree | undefined {
  if (!id) return undefined;
  const edited = useEditorNpcStore.getState().dialogueTrees[id];
  if (edited) return edited;
  return SEED_DIALOGUES.find((t) => t.id === id);
}

// All selectable dialogue tree ids (seed + editor) for editor dropdowns.
export function listDialogueTreeIds(): { id: string; source: 'seed' | 'editor' }[] {
  const editor = Object.keys(useEditorNpcStore.getState().dialogueTrees).map((id) => ({ id, source: 'editor' as const }));
  const seed = SEED_DIALOGUES.map((t) => ({ id: t.id, source: 'seed' as const }));
  return [...editor, ...seed];
}
