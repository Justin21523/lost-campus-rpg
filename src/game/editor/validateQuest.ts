import type { EditorQuest } from '../../types/editorQuest';
import { useEditorQuestStore } from '../../stores/editorQuestStore';
import { getQuest } from '../quest/editorQuestToQuest';
import { getNpcProfile } from '../../data/npcs';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { SEED_AREAS } from '../../data/areas';
import { getGeneratedAreas } from '../generation/runtime/generatedRuntime';

// Phase 101 — validate an editor quest. Blocking errors (structural) + non-blocking warnings
// (best-effort reference resolution). The inspector shows them; nothing blocks authoring/export.
export interface QuestValidation {
  ok: boolean;
  errors: string[];
  warnings: string[];
}

function areaExists(id: string): boolean {
  return SEED_AREAS.some((a) => a.id === id) || getGeneratedAreas().some((a) => a.id === id);
}

export function validateQuest(eq: EditorQuest, all: EditorQuest[]): QuestValidation {
  const errors: string[] = [];
  const warnings: string[] = [];

  // (1) unique code + id.
  if (eq.code && all.some((o) => o.id !== eq.id && o.code === eq.code)) errors.push(`code "${eq.code}" is not unique`);
  if (!eq.title.trim()) errors.push('title is empty');

  // (2) objective ids unique within the quest + have a target where required.
  const seen = new Set<string>();
  for (const o of eq.objectives) {
    if (seen.has(o.id)) errors.push(`duplicate objective id ${o.id}`);
    seen.add(o.id);
    const needsTarget = !['discoverYokai', 'recruitYokai', 'defeatYokai', 'completeActivity', 'visitArea', 'collectItem', 'completeDispatchTask'].includes(o.type);
    if (needsTarget && !o.targetId && !o.relatedTriggerId && !o.relatedAreaId) warnings.push(`objective "${o.type}" has no target`);
  }
  if (eq.objectives.length === 0) errors.push('quest has no objectives');

  // (3) reward items / yokai resolve (warn).
  for (const r of eq.rewards) {
    if ((r.type === 'yokaiExp' || r.type === 'friendshipExp' || r.type === 'codexEntry') && r.targetId && !getYokaiDefinition(r.targetId)) {
      warnings.push(`reward ${r.type}: yokai "${r.targetId}" not found`);
    }
    if (r.type === 'unlockArea' && r.targetId && !areaExists(r.targetId)) warnings.push(`reward unlockArea: area "${r.targetId}" not found`);
  }

  // (4) startingNPCId resolves.
  if (eq.startingNPCId && !getNpcProfile(eq.startingNPCId)) warnings.push(`startingNPCId "${eq.startingNPCId}" not found`);

  // (5) prerequisites + unlock areas resolve.
  for (const p of eq.prerequisiteQuestIds) if (!getQuest(p)) warnings.push(`prerequisite quest "${p}" not found`);
  for (const a of eq.unlocksAreaIds) if (!areaExists(a)) warnings.push(`unlocksAreaIds: area "${a}" not found`);

  return { ok: errors.length === 0, errors, warnings };
}

export function validateQuestLive(eq: EditorQuest): QuestValidation {
  return validateQuest(eq, useEditorQuestStore.getState().quests);
}
