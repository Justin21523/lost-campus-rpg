import type { EditorNpc } from '../../types/editorNPC';
import { MODEL_ASSETS } from '../../data/yokaiModelAssets';
import { getDialogueTree } from '../dialogue/dialogueRegistry';
import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { useQuestStore } from '../../stores/questStore';

// Phase 101 — validate an Editor NPC against live registries. Returns blocking errors and
// non-blocking warnings; the inspector shows them, the project export never blocks on them.
export interface NpcValidation {
  ok: boolean;
  errors: string[];
  warnings: string[];
}

// A quest id is considered known if it is registered in the runtime store (seed, generated,
// or a synced editor quest). Unsynced editor quests surface as a warning, not an error.
function questKnown(id: string): boolean {
  return !!useQuestStore.getState().getQuestById(id);
}

export function validateNpc(n: EditorNpc, all: EditorNpc[]): NpcValidation {
  const errors: string[] = [];
  const warnings: string[] = [];

  // (1) code unique across editor NPCs.
  if (n.code) {
    const dup = all.some((o) => o.id !== n.id && o.code && o.code === n.code);
    if (dup) errors.push(`code "${n.code}" is not unique`);
  }

  // (2) dialogueTreeId resolves.
  if (n.dialogueTreeId && !getDialogueTree(n.dialogueTreeId)) {
    errors.push(`dialogueTreeId "${n.dialogueTreeId}" not found`);
  }

  // (3) quest bindings resolve (warn for not-yet-synced editor quests).
  const questFields: [string, string[] | undefined][] = [
    ['startsQuestIds', n.startsQuestIds],
    ['completesQuestIds', n.completesQuestIds],
    ['relatedQuestIds', n.relatedQuestIds],
  ];
  for (const [field, ids] of questFields) {
    for (const id of ids ?? []) {
      if (!questKnown(id)) warnings.push(`${field}: quest "${id}" not found (sync it to the game?)`);
    }
  }

  // (4) modelAssetId exists in the catalog.
  if (n.modelAssetId && !MODEL_ASSETS[n.modelAssetId]) {
    errors.push(`modelAssetId "${n.modelAssetId}" not in catalog`);
  }

  return { ok: errors.length === 0, errors, warnings };
}

// Convenience: validate a single NPC against the current store contents.
export function validateNpcLive(n: EditorNpc): NpcValidation {
  return validateNpc(n, useEditorNpcStore.getState().addedNpcs);
}

export function validateAllNpcs(): Record<string, NpcValidation> {
  const all = useEditorNpcStore.getState().addedNpcs;
  return Object.fromEntries(all.map((n) => [n.id, validateNpc(n, all)]));
}
