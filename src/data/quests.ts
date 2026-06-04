import type { Quest } from '../types/quest';

export const SEED_QUESTS: Quest[] = [
  {
    id: 'quest_unlock_old_library',
    title: 'The Sealed Library',
    description: 'Find the rusty key and unlock the old library entrance.',
    objectives: [
      { id: 'obj_1', description: 'Find the Rusty Key', isCompleted: false },
      { id: 'obj_2', description: 'Unlock the Old Library Door', isCompleted: false }
    ],
    rewards: ['item_research_notes'],
    status: 'NotStarted'
  }
];