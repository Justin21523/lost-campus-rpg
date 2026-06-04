import type { Area } from '../types/area';

export const SEED_AREAS: Area[] = [
  {
    id: 'area_central_courtyard',
    name: 'Central Courtyard',
    description: 'The main plaza of the campus. A good starting point for exploration.',
    connectedAreas: ['area_old_library_entrance'],
    spawnPoint: { x: 0, y: 1, z: 0 }
  }
];