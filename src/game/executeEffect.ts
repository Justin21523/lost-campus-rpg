import { DialogueEffect } from '../types/dialogue';
import { useInventoryStore } from '../stores/inventoryStore';
import { useQuestStore } from '../stores/questStore';
import { useCodexStore } from '../stores/codexStore';
import { useFlagStore } from '../stores/flagStore';
import { autoSave } from './save/autoSave';

export function executeEffect(effect: DialogueEffect): void {
  switch (effect.type) {
    case 'addItem':
      useInventoryStore.getState().addItem(effect.itemId, 1);
      break;
    case 'updateObjective':
      useQuestStore.getState().updateObjective(effect.questId, effect.objectiveId, true);
      break;
    case 'startQuest':
      useQuestStore.getState().startQuest(effect.questId);
      break;
    case 'completeQuest':
      useQuestStore.getState().completeQuest(effect.questId);
      break;
    case 'discoverYokai':
      useCodexStore.getState().unlockYokai(effect.yokaiId);
      break;
    case 'setWorldFlag':
      useFlagStore.getState().setFlag(effect.flag);
      break;
  }
  autoSave();
}
