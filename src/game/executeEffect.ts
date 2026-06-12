import { DialogueEffect } from '../types/dialogue';
import { useInventoryStore } from '../stores/inventoryStore';
import { useQuestStore } from '../stores/questStore';
import { useCodexStore } from '../stores/codexStore';
import { useFlagStore } from '../stores/flagStore';
import { useFriendshipStore } from '../stores/friendshipStore';
import { useActivityStore } from '../stores/activityStore';
import { useDialogueStore } from '../stores/dialogueStore';
import { startEncounterBattle } from './battle/startEncounterBattle';
import { notifyYokaiQuestProgress } from './quest/yokaiQuestTracker';
import { autoSave } from './save/autoSave';
import { startScenario, spawnRandomScenario } from './incident/trafficIncidentRunner';
import { useTransformStore } from '../stores/transformStore';
import { useToolStore } from '../stores/toolStore';

export function executeEffect(effect: DialogueEffect): void {
  switch (effect.type) {
    case 'addItem':
    case 'giveItem':
      useInventoryStore.getState().addItem(effect.itemId, effect.quantity ?? 1);
      break;
    case 'updateObjective':
    case 'completeObjective':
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
    // Phase 101 — new effect kinds.
    case 'increaseFriendship':
      useFriendshipStore.getState().addFriendship(effect.yokaiId, effect.amount ?? 10);
      break;
    case 'startActivity':
      useActivityStore.getState().startActivity(effect.activityId);
      break;
    case 'startBattle':
      startEncounterBattle(effect.enemyId);
      break;
    case 'openShop':
      // No shop system yet — set a reserved flag the future shop phase can react to.
      useFlagStore.getState().setFlag(`shop_open_${effect.shopId ?? 'default'}`);
      break;
    case 'closeDialogue':
      useDialogueStore.getState().endDialogue();
      break;
    // Phase 6d (POLI port) — wire to systems this fork now has.
    case 'startIncident':
      startScenario(effect.incidentId); // traffic-incident scenario by id
      break;
    case 'spawnRandomIncident':
      spawnRandomScenario(); // director picks a weighted eligible scenario near the player
      break;
    case 'unlockTool':
      useToolStore.getState().unlockTool(effect.toolId); // Phase 7e — real runtime unlock (was flag-backed)
      break;
    case 'setForm': {
      const ts = useTransformStore.getState();
      if (ts.form !== effect.form) ts.toggleForm();
      break;
    }
    case 'setActiveCharacter':
      useTransformStore.getState().setCharacter(effect.charId);
      break;
  }
  // Quest objectives may depend on any of the above (friendship, items, flags…).
  notifyYokaiQuestProgress();
  autoSave();
}
