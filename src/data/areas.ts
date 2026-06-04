import { Area } from '../types/area';

export const SEED_AREAS: Area[] = [
  {
    id: 'area_central_courtyard',
    name: 'Central Courtyard',
    description: 'The main plaza of the campus. A good starting point for exploration.',
    connectedAreas: [
      'area_old_library_entrance',
      'area_school_entrance',
      'area_shrine_path',
      'area_shopping_street',
    ],
    spawnPoint: { x: 0, y: 1, z: 0 },
  },
  {
    id: 'area_old_library_entrance',
    name: 'Old Library Entrance',
    description: 'A quiet, dusty area filled with ancient books and mysterious energy.',
    connectedAreas: ['area_central_courtyard'],
    spawnPoint: { x: 0, y: 1, z: 5 },
    unlockCondition: {
      type: 'questCompleted',
      targetId: 'quest_unlock_old_library',
    },
  },
  {
    id: 'area_school_entrance',
    name: 'School Entrance',
    description: 'The grand entrance to the main school building. Students and staff pass through here daily.',
    connectedAreas: ['area_central_courtyard'],
    spawnPoint: { x: 0, y: 1, z: 0 },
  },
  {
    id: 'area_shrine_path',
    name: 'Shrine Path',
    description: 'A stone-paved path leading to an old campus shrine. Strange sounds drift from the trees.',
    connectedAreas: ['area_central_courtyard'],
    spawnPoint: { x: 0, y: 1, z: 0 },
    unlockCondition: {
      type: 'questCompleted',
      targetId: 'quest_clear_old_library_warden',
    },
  },
  {
    id: 'area_shopping_street',
    name: 'Shopping Street',
    description: 'A lively street lined with student-facing shops. Something feels off about the food stalls.',
    connectedAreas: ['area_central_courtyard'],
    spawnPoint: { x: 0, y: 1, z: 0 },
  },
];
