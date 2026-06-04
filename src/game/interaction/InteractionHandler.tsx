import { useEffect } from 'react';
import { useInteractionStore } from '../../stores/interactionStore';
import { useDialogueStore } from '../../stores/dialogueStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useQuestStore } from '../../stores/questStore';
import { useCodexStore } from '../../stores/codexStore';
import { useEncounterStore } from '../../stores/encounterStore';
import { useDoorStore } from '../../stores/doorStore';
import { autoSave } from '../save/autoSave';
import { SEED_NPCS } from '../../data/npcs';

export const InteractionHandler = () => {
  const { currentTargetId, targetType, clearTarget } = useInteractionStore();
  const { startDialogue } = useDialogueStore();
  const { addItem, hasItem, markPickedUp } = useInventoryStore();
  const { startQuest, updateObjective, completeQuest } = useQuestStore();
  const { unlockYokai } = useCodexStore();
  const { startEncounter } = useEncounterStore();
  const { unlockDoor } = useDoorStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyE' && currentTargetId && targetType) {
        if (targetType === 'npc') {
          const npc = SEED_NPCS.find(n => n.id === currentTargetId);
          if (npc && npc.dialogueTreeId) {
            startDialogue(npc.dialogueTreeId);
            // Discover the NPC's associated yokai on first contact
            if (npc.associatedYokaiId) {
              unlockYokai(npc.associatedYokaiId);
            }
            if (currentTargetId === 'npc_researcher_mina') {
              startQuest('quest_unlock_old_library');
              autoSave();
            }
          }
        }
        else if (targetType === 'yokai') {
          unlockYokai(currentTargetId);
          clearTarget(currentTargetId);
          autoSave();
        } 
        else if (targetType === 'item') {
          addItem(currentTargetId);
          markPickedUp(currentTargetId);
          clearTarget(currentTargetId);
          
          if (currentTargetId === 'item_rusty_key') {
            updateObjective('quest_unlock_old_library', 'obj_find_rusty_key', true);
            unlockYokai('yokai_jibanyan_placeholder');
          }
          autoSave();
        } 
        else if (targetType === 'door') {
          if (hasItem('item_rusty_key')) {
            startDialogue('dialogue_door_unlocked');
            updateObjective('quest_unlock_old_library', 'obj_unlock_old_library', true);
            completeQuest('quest_unlock_old_library');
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
    startQuest, 
    updateObjective, 
    completeQuest,
    unlockYokai,
    startEncounter,
    unlockDoor
  ]);

  return null;
};
