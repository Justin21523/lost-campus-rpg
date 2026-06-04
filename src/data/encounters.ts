import { EncounterRule } from '../types/encounter';

export const SEED_ENCOUNTERS: EncounterRule[] = [
  {
    id: 'enc_courtyard_test',
    triggerAreaId: 'area_central_courtyard',
    enemyYokaiId: 'yokai_komasan_placeholder', // Using Komasan as a test encounter
    encounterChance: 1.0, // 100% for easy testing
    isBoss: false
  }
];