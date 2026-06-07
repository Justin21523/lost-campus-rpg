import type { Vec3 } from '../game/edit/sceneEditMerge';

// Phase 88 — an NPC created in Editor Mode. Fully data-driven: placed/moved like any
// editable object, resolved into an NPCProfile at runtime by getNpcProfile so the existing
// interaction + dialogue pipeline treats it like a seed NPC. Persists to its own store
// (never source files); a linked dialogueTreeId points at a tree authored in the editor.
export interface EditorNpc {
  id: string;                    // stable, e.g. 'enpc_<rand>'
  areaId: string;                // placement area (= zoneId)
  position: Vec3;                // base position (transform overrides via sceneEditStore)
  displayName: string;
  role: string;
  dialogueTreeId: string | null;
  relatedQuestIds: string[];
  relatedYokaiIds: string[];
  scheduleProfileId: string | null;
  modelAssetId: string | null;   // when set, a GLB replaces the capsule stub
  interactionLabel: string;      // proximity prompt, e.g. 'Talk to Mina'
  color: string;
  tags: string[];
}

export function createDefaultEditorNpc(id: string, areaId: string, position: Vec3): EditorNpc {
  return {
    id,
    areaId,
    position,
    displayName: 'New NPC',
    role: 'Villager',
    dialogueTreeId: null,
    relatedQuestIds: [],
    relatedYokaiIds: [],
    scheduleProfileId: null,
    modelAssetId: null,
    interactionLabel: 'Talk',
    color: '#fbbf24',
    tags: [],
  };
}
