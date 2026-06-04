import { useEffect } from 'react';
import { useInteractionStore } from '../../stores/interactionStore';
import { useDialogueStore } from '../../stores/dialogueStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useQuestStore } from '../../stores/questStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useCodexStore } from '../../stores/codexStore';
import { useEncounterStore } from '../../stores/encounterStore';
import { useDoorStore } from '../../stores/doorStore';
import { useWorldStore } from '../../stores/worldStore';
import { useProgressionStore } from '../../stores/progressionStore';
import { useDailyQuestStore } from '../../stores/dailyQuestStore';
import { autoSave } from '../save/autoSave';
import { SEED_NPCS } from '../../data/npcs';
import { SEED_AREAS } from '../../data/areas';

export const InteractionHandler = () => {
  const { currentTargetId, targetType, clearTarget } = useInteractionStore();
  const { startDialogue } = useDialogueStore();
  const { addItem, hasItem, markPickedUp } = useInventoryStore();
  const { updateObjective, completeQuest } = useQuestStore();
  const { unlockYokai } = useCodexStore();
  const { startEncounter } = useEncounterStore();
  const { unlockDoor } = useDoorStore();
  const { discoverArea } = useWorldStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyE' && currentTargetId && targetType) {
        if (targetType === 'npc') {
          const npc = SEED_NPCS.find((n) => n.id === currentTargetId);
          if (npc && npc.dialogueTreeId) {
            // Compute state-aware entry node for Researcher Mina
            let startNodeId: string | undefined;
            if (currentTargetId === 'npc_researcher_mina') {
              const questStatus = useQuestStore
                .getState()
                .getQuestById('quest_unlock_old_library')?.status;
              const keyInBag = useInventoryStore.getState().hasItem('item_rusty_key');
              if (questStatus === 'Completed') {
                startNodeId = 'node_completed';
              } else if (questStatus === 'InProgress' && keyInBag) {
                startNodeId = 'node_key_found';
              } else if (questStatus === 'InProgress') {
                startNodeId = 'node_no_key_yet';
              }
              // undefined → rootNodeId (first meeting)
            }

            startDialogue(npc.dialogueTreeId, startNodeId);
            useDailyQuestStore.getState().recordTaskProgress('talkToNpc');

            // Discover associated yokai on first contact
            if (npc.associatedYokaiId) {
              if (!useCodexStore.getState().isUnlocked(npc.associatedYokaiId)) {
                useDailyQuestStore.getState().recordTaskProgress('discoverYokai');
              }
              unlockYokai(npc.associatedYokaiId);
              autoSave();
            }
          }
        } else if (targetType === 'yokai') {
          if (!useCodexStore.getState().isUnlocked(currentTargetId)) {
            useDailyQuestStore.getState().recordTaskProgress('discoverYokai');
          }
          unlockYokai(currentTargetId);
          useProgressionStore.getState().addFriendshipExp(currentTargetId, 10);
          clearTarget(currentTargetId);
          autoSave();
        } else if (targetType === 'item') {
          addItem(currentTargetId);
          markPickedUp(currentTargetId);
          clearTarget(currentTargetId);

          if (currentTargetId === 'item_rusty_key') {
            updateObjective('quest_unlock_old_library', 'obj_find_rusty_key', true);
            if (!useCodexStore.getState().isUnlocked('yokai_jibanyan_placeholder')) {
              useDailyQuestStore.getState().recordTaskProgress('discoverYokai');
            }
            unlockYokai('yokai_jibanyan_placeholder');
          }
          autoSave();
        } else if (targetType === 'door') {
          if (hasItem('item_rusty_key')) {
            startDialogue('dialogue_door_unlocked');
            updateObjective('quest_unlock_old_library', 'obj_unlock_old_library', true);
            completeQuest('quest_unlock_old_library');
            if (!useCodexStore.getState().isUnlocked('yokai_komasan_placeholder')) {
              useDailyQuestStore.getState().recordTaskProgress('discoverYokai');
            }
            unlockYokai('yokai_komasan_placeholder');
            unlockDoor('door_old_library');
            clearTarget('door_old_library');
            autoSave();
          } else {
            startDialogue('dialogue_door_locked');
          }
        } else if (targetType === 'encounter') {
          startEncounter(currentTargetId);
          clearTarget(currentTargetId);
        } else if (targetType === 'gate') {
          const targetArea = SEED_AREAS.find((a) => a.id === currentTargetId);
          if (targetArea) {
            const cond = targetArea.unlockCondition;
            const locked = cond
              ? cond.type === 'questCompleted'
                ? useQuestStore.getState().getQuestById(cond.targetId)?.status !== 'Completed'
                : !useInventoryStore.getState().hasItem(cond.targetId)
              : false;

            if (locked) {
              startDialogue('dialogue_gate_locked');
            } else {
              usePlayerStore.getState().travelToArea(targetArea.id, targetArea.spawnPoint);
              discoverArea(targetArea.id);
              clearTarget(targetArea.id);
              autoSave();
            }
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentTargetId,
    targetType,
    startDialogue,
    addItem,
    hasItem,
    markPickedUp,
    clearTarget,
    updateObjective,
    completeQuest,
    unlockYokai,
    startEncounter,
    unlockDoor,
    discoverArea,
  ]);

  return null;
};
