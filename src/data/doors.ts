import { DoorData } from '../types/door';

export const SEED_DOORS: DoorData[] = [
  {
    id: 'door_old_library',
    label: 'Locked Library Door',
    position: [0, 2, -10],
    unlockItemId: 'item_rusty_key',
    linkedQuestId: 'quest_unlock_old_library',
    linkedObjectiveId: 'obj_unlock_old_library',
  },
  {
    id: 'door_school_storage',
    label: 'School Storage Door',
    position: [8, 2, -13],
    unlockItemId: 'item_storage_key',
    linkedQuestId: 'quest_storage_key_errand',
    linkedObjectiveId: 'obj_unlock_school_storage',
  },
  {
    id: 'door_forest_service_gate',
    label: 'Forest Service Gate',
    position: [-8, 2, -12],
    unlockItemId: 'item_forest_pass',
    linkedQuestId: 'quest_forest_edge_survey',
    linkedObjectiveId: 'obj_unlock_forest_service_gate',
  }
];
