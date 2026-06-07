import type { NPCProfile } from '../types/npc';
import type { EditorNpc } from '../types/editorNPC';
import { NPC_TYPE_DEFAULT_ROLE } from '../types/editorNPC';
import { useEditorNpcStore } from '../stores/editorNpcStore';

export const SEED_NPCS: NPCProfile[] = [
  {
    id: 'npc_researcher_mina',
    name: 'Researcher Mina',
    role: 'Quest Giver',
    associatedYokaiId: null,
    dialogueTreeId: 'dialogue_mina',
  },
  {
    id: 'npc_whisper',
    name: 'Whisper',
    role: 'Research Guide',
    associatedYokaiId: 'yokai_whisper_placeholder',
    dialogueTreeId: 'dialogue_whisper_tutorial',
  },
  {
    id: 'npc_gate_guard_haru',
    name: 'Gate Guard Haru',
    role: 'School Entrance Monitor',
    associatedYokaiId: null,
    dialogueTreeId: 'dialogue_gate_guard_haru',
  },
  {
    id: 'npc_shrine_caretaker_emi',
    name: 'Caretaker Emi',
    role: 'Shrine Path Keeper',
    associatedYokaiId: null,
    dialogueTreeId: 'dialogue_shrine_caretaker_emi',
  },
  {
    id: 'npc_vendor_sora',
    name: 'Vendor Sora',
    role: 'Snack Stall Owner',
    associatedYokaiId: null,
    dialogueTreeId: 'dialogue_vendor_sora',
  },
  {
    id: 'npc_forest_ranger_ren',
    name: 'Ranger Ren',
    role: 'Forest Edge Surveyor',
    associatedYokaiId: null,
    dialogueTreeId: 'dialogue_forest_ranger_ren',
  },
  {
    id: 'npc_janitor_aki',
    name: 'Janitor Aki',
    role: 'Storage Key Holder',
    associatedYokaiId: null,
    dialogueTreeId: 'dialogue_janitor_aki',
  },
  {
    id: 'npc_student_lookout',
    name: 'Student Lookout',
    role: 'Rooftop Watcher',
    associatedYokaiId: null,
    dialogueTreeId: 'dialogue_student_lookout',
  },
  {
    id: 'npc_teacher_kato',
    name: 'Teacher Kato',
    role: 'Former Homeroom Teacher',
    associatedYokaiId: null,
    dialogueTreeId: 'dialogue_teacher_kato',
  },
  // Phase 16 NPCs
  {
    id: 'npc_student_hana',
    name: 'Student Hana',
    role: 'Wandering Student',
    associatedYokaiId: null,
    dialogueTreeId: 'dialogue_student_hana',
  },
  {
    id: 'npc_student_rio',
    name: 'Student Rio',
    role: 'Wandering Student',
    associatedYokaiId: null,
    dialogueTreeId: 'dialogue_student_rio',
  },
  {
    id: 'npc_librarian_sara',
    name: 'Librarian Sara',
    role: 'Old Library Keeper',
    associatedYokaiId: null,
    dialogueTreeId: 'dialogue_librarian_sara',
  },
  {
    id: 'npc_club_president_dai',
    name: 'Club President Dai',
    role: 'Club Organizer',
    associatedYokaiId: null,
    dialogueTreeId: 'dialogue_club_president_dai',
  },
  {
    id: 'npc_cafeteria_nene',
    name: 'Staff Nene',
    role: 'Cafeteria Cook',
    associatedYokaiId: null,
    dialogueTreeId: 'dialogue_cafeteria_nene',
  },
  {
    id: 'npc_masked_stranger',
    name: 'Masked Stranger',
    role: 'Unknown',
    associatedYokaiId: null,
    dialogueTreeId: 'dialogue_masked_stranger',
  },
];

// Phase 88 — map an Editor-created NPC into the runtime NPCProfile shape.
export function editorNpcToProfile(n: EditorNpc): NPCProfile {
  return {
    id: n.id,
    name: n.displayName,
    // Fall back to the archetype's default role label when the role field is left blank.
    role: n.role || (n.npcType ? NPC_TYPE_DEFAULT_ROLE[n.npcType] : 'Villager'),
    associatedYokaiId: n.relatedYokaiIds[0] ?? null,
    dialogueTreeId: n.dialogueTreeId,
    modelAssetId: n.modelAssetId ?? undefined,
    modelStatus: n.modelAssetId ? 'ready' : 'stub',
    animation: n.animation,
  };
}

// Resolve an NPC by id: seed NPCs first, then Editor-created NPCs. Lets the existing
// interaction + rendering pipeline treat editor NPCs exactly like authored ones.
export function getNpcProfile(id: string): NPCProfile | undefined {
  const seed = SEED_NPCS.find((n) => n.id === id);
  if (seed) return seed;
  const edited = useEditorNpcStore.getState().addedNpcs.find((n) => n.id === id);
  return edited ? editorNpcToProfile(edited) : undefined;
}
