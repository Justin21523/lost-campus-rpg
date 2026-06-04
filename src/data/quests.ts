import { Quest } from '../types/quest';

export const SEED_QUESTS: Quest[] = [
  {
    id: 'quest_unlock_old_library',
    title: 'The Sealed Library',
    description: 'Researcher Mina needs help opening the old library entrance.',
    objectives: [
      { id: 'obj_find_rusty_key', description: 'Find the Rusty Key', isCompleted: false },
      { id: 'obj_unlock_old_library', description: 'Unlock the Old Library Door', isCompleted: false }
    ],
    rewards: ['item_research_notes'], // Placeholder reward ID
    status: 'NotStarted'
  },
  {
    id: 'quest_clear_old_library_warden',
    title: 'The Old Library Warden',
    description: 'A hostile placeholder blocks the route beyond the old library.',
    objectives: [
      {
        id: 'obj_defeat_old_library_warden',
        description: 'Defeat the Old Library Warden',
        isCompleted: false
      }
    ],
    rewards: [],
    status: 'NotStarted'
  }
];
