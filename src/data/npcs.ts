import type { NPCProfile } from '../types/npc';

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
];
