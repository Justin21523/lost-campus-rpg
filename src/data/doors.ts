import { DoorData } from '../types/door';

export const SEED_DOORS: DoorData[] = [
  {
    id: 'door_old_library',
    label: 'Locked Library Door',
    position: [0, 2, -10],
    unlockItemId: 'item_rusty_key',
    linkedQuestId: 'quest_unlock_old_library',
    linkedObjectiveId: 'obj_unlock_old_library',
  }
];
