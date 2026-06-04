import { useEffect } from 'react';
import { useInteractionStore } from '../../stores/interactionStore';
import { useDialogueStore } from '../../stores/dialogueStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useQuestStore } from '../../stores/questStore';
import { SEED_NPCS } from '../../data/npcs';

export const InteractionHandler = () => {
  const { currentTargetId, targetType, clearTarget } = useInteractionStore();
  const { startDialogue } = useDialogueStore();
  const { addItem, hasItem } = useInventoryStore();
  const { startQuest, updateObjective, completeQuest } = useQuestStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyE' && currentTargetId && targetType) {
        if (targetType === 'npc') {
          const npc = SEED_NPCS.find(n => n.id === currentTargetId);
          if (npc && npc.dialogueTreeId) {
            startDialogue(npc.dialogueTreeId);
            
            // Data-driven quest trigger: Talking to specific NPC starts the quest
            if (currentTargetId === 'npc_researcher_mina') {
              startQuest('quest_unlock_old_library');
            }
          }
        } 
        else if (targetType === 'item') {
          addItem(currentTargetId);
          clearTarget(currentTargetId);
          
          // Data-driven quest progression: Picking up specific item updates objective
          if (currentTargetId === 'item_rusty_key') {
            updateObjective('quest_unlock_old_library', 'obj_find_key', true);
          }
        } 
        else if (targetType === 'door') {
          if (hasItem('item_rusty_key')) {
            startDialogue('dialogue_door_unlocked');
            updateObjective('quest_unlock_old_library', 'obj_unlock_door', true);
            
            // Check if all objectives are met to complete the quest
            // (Simplified check for this prototype phase)
            completeQuest('quest_unlock_old_library');
          } else {
            startDialogue('dialogue_door_locked');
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
    clearTarget, 
    startQuest, 
    updateObjective, 
    completeQuest
  ]);

  return null;
};