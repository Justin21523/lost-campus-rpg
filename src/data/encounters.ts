import { BossEncounter, EncounterRule } from '../types/encounter';

export const SEED_ENCOUNTERS: EncounterRule[] = [
  {
    id: 'enc_courtyard_test',
    triggerAreaId: 'area_central_courtyard',
    enemyYokaiId: 'yokai_komasan_placeholder', // Using Komasan as a test encounter
    encounterChance: 1.0, // 100% for easy testing
    isBoss: false
  },
  {
    id: 'enc_shopping_receipt_sprite',
    triggerAreaId: 'area_shopping_street',
    enemyYokaiId: 'yokai_receipt_sprite_placeholder',
    encounterChance: 1.0,
    isBoss: false
  },
  {
    id: 'enc_forest_shadow_moth',
    triggerAreaId: 'area_forest_edge',
    enemyYokaiId: 'yokai_shadow_moth_placeholder',
    encounterChance: 1.0,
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
  {
    id: 'boss_forest_stump_sentinel',
    enemyYokaiId: 'boss_forest_stump_placeholder',
    displayName: 'Forest Stump Sentinel',
    triggerAreaId: 'area_forest_edge',
    prerequisiteQuestId: 'quest_forest_edge_survey',
    completionQuestId: 'quest_forest_stump_challenge',
    completionObjectiveId: 'obj_defeat_forest_stump',
    unlockAreaId: 'area_forest_edge',
    phaseTwoHpPercent: 0.5,
    phaseThreeHpPercent: 0.2,
  },
];
