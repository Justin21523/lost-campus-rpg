import { create } from 'zustand';
import { SEED_DIALOGUES } from '../data/dialogues';
import { useInventoryStore } from './inventoryStore';
import { useQuestStore } from './questStore';
import { useCodexStore } from './codexStore';
import { useFlagStore } from './flagStore';
import { autoSave } from '../game/save/autoSave';

interface DialogueState {
  isActive: boolean;
  currentTreeId: string | null;
  currentNodeId: string | null;
  startDialogue: (treeId: string, startNodeId?: string) => void;
  selectChoice: (choiceId: string) => void;
  advanceDialogue: () => void;
  endDialogue: () => void;
}

export const useDialogueStore = create<DialogueState>((set, get) => ({
  isActive: false,
  currentTreeId: null,
  currentNodeId: null,

  startDialogue: (treeId, startNodeId) => {
    const tree = SEED_DIALOGUES.find((t) => t.id === treeId);
    if (tree) {
      const nodeId = startNodeId ?? tree.rootNodeId;
      set({ isActive: true, currentTreeId: treeId, currentNodeId: nodeId });
    }
  },

  selectChoice: (choiceId) => {
    const { currentTreeId, currentNodeId } = get();
    if (!currentTreeId || !currentNodeId) return;

    const tree = SEED_DIALOGUES.find((t) => t.id === currentTreeId);
    const currentNode = tree?.nodes[currentNodeId];
    const selected = currentNode?.choices?.find((c) => c.id === choiceId);
    if (!selected) return;

    // Execute effect
    const effect = selected.effect;
    if (effect) {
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

    // Advance to next node or end
    if (selected.nextNodeId) {
      set({ currentNodeId: selected.nextNodeId });
    } else {
      get().endDialogue();
    }
  },

  advanceDialogue: () => {
    const { currentTreeId, currentNodeId } = get();
    if (!currentTreeId || !currentNodeId) return;
    const tree = SEED_DIALOGUES.find((t) => t.id === currentTreeId);
    const node = tree?.nodes[currentNodeId];
    if (node?.nextNodeId) {
      set({ currentNodeId: node.nextNodeId });
    } else {
      get().endDialogue();
    }
  },

  endDialogue: () => {
    set({ isActive: false, currentTreeId: null, currentNodeId: null });
  },
}));
