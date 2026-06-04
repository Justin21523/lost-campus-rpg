import { BossEncounter, EncounterRule } from '../types/encounter';

export const SEED_ENCOUNTERS: EncounterRule[] = [
  {
    id: 'enc_courtyard_test',
    triggerAreaId: 'area_central_courtyard',
    enemyYokaiId: 'yokai_komasan_placeholder', // Using Komasan as a test encounter
    encounterChance: 1.0, // 100% for easy testing
    isBoss: false
  }
];

export const SEED_BOSS_ENCOUNTERS: BossEncounter[] = [
  {
    id: 'boss_old_library_warden',
    enemyYokaiId: 'boss_old_library_warden_placeholder',
    displayName: 'Old Library Warden',
    triggerAreaId: 'area_old_library_entrance',
    prerequisiteQuestId: 'quest_unlock_old_library',
    completionQuestId: 'quest_clear_old_library_warden',
    completionObjectiveId: 'obj_defeat_old_library_warden',
    unlockAreaId: 'area_shrine_path',
    phaseTwoHpPercent: 0.5,
    phaseThreeHpPercent: 0.2,
  },
];
