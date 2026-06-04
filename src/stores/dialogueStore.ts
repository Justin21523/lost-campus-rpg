import { create } from 'zustand';
import { SEED_DIALOGUES } from '../data/dialogues';
import { useInventoryStore } from './inventoryStore';   // [NEW]
import { useQuestStore } from './questStore'; 

interface DialogueState {
  isActive: boolean;
  currentTreeId: string | null;
  currentNodeId: string | null;
  startDialogue: (treeId: string) => void;
  selectChoice: (choiceId: string) => void;
  advanceDialogue: () => void;
  endDialogue: () => void;
}

export const useDialogueStore = create<DialogueState>((set, get) => ({
  isActive: false,
  currentTreeId: null,
  currentNodeId: null,
  startDialogue: (treeId) => {
    const tree = SEED_DIALOGUES.find(t => t.id === treeId);
    if (tree) {
      set({ isActive: true, currentTreeId: treeId, currentNodeId: tree.rootNodeId });
    }
  },
  selectChoice: (choiceId) => {
    const { currentTreeId, currentNodeId } = get();
    if (!currentTreeId || !currentNodeId) return;
    
    const tree = SEED_DIALOGUES.find(t => t.id === currentTreeId);
    const currentNode = tree?.nodes[currentNodeId];
    const selectedChoice = currentNode?.choices?.find(c => c.id === choiceId);

    if (selectedChoice) {
      // 1. 執行 Effect
      if (selectedChoice.effect?.type === 'addItem') {
        useInventoryStore.getState().addItem(selectedChoice.effect.itemId, 1);
      } else if (selectedChoice.effect?.type === 'updateObjective') {
        useQuestStore.getState().updateObjective(
          selectedChoice.effect.questId, 
          selectedChoice.effect.objectiveId, 
          true
        );
      }

      // 2. 推進到下一個節點或結束
      if (selectedChoice.nextNodeId) {
        set({ currentNodeId: selectedChoice.nextNodeId });
      } else {
        get().endDialogue();
      }
    }
  },
  // [ADD] 支援舊版無 choices 節點的自動推進
  advanceDialogue: () => {
    const { currentTreeId, currentNodeId } = get();
    if (!currentTreeId || !currentNodeId) return;
    const tree = SEED_DIALOGUES.find(t => t.id === currentTreeId);
    const node = tree?.nodes[currentNodeId];
    if (node?.nextNodeId) {
      set({ currentNodeId: node.nextNodeId });
    } else {
      get().endDialogue();
    }
  },
  endDialogue: () => {
    set({ isActive: false, currentTreeId: null, currentNodeId: null });
  }
}));
