import { create } from 'zustand';
import type { DialogueTree } from '../types/dialogue';
import { SEED_DIALOGUES } from '../data/dialogues';
import { executeEffect } from '../game/executeEffect';

interface DialogueState {
  isActive: boolean;
  currentTreeId: string | null;
  currentNodeId: string | null;
  tempTrees: DialogueTree[];
  startDialogue: (treeId: string, startNodeId?: string) => void;
  selectChoice: (choiceId: string) => void;
  advanceDialogue: () => void;
  endDialogue: () => void;
  registerTempTree: (tree: DialogueTree) => void;
  clearTempTrees: () => void;
}

export const useDialogueStore = create<DialogueState>((set, get) => ({
  isActive: false,
  currentTreeId: null,
  currentNodeId: null,
  tempTrees: [],

  startDialogue: (treeId, startNodeId) => {
    const allTrees = [...get().tempTrees, ...SEED_DIALOGUES];
    const tree = allTrees.find((t) => t.id === treeId);
    if (tree) {
      const nodeId = startNodeId ?? tree.rootNodeId;
      set({ isActive: true, currentTreeId: treeId, currentNodeId: nodeId });
    }
  },

  selectChoice: (choiceId) => {
    const { currentTreeId, currentNodeId } = get();
    if (!currentTreeId || !currentNodeId) return;

    const allTrees = [...get().tempTrees, ...SEED_DIALOGUES];
    const tree = allTrees.find((t) => t.id === currentTreeId);
    const currentNode = tree?.nodes[currentNodeId];
    const selected = currentNode?.choices?.find((c) => c.id === choiceId);
    if (!selected) return;

    if (selected.effect) {
      executeEffect(selected.effect);
    }

    if (selected.nextNodeId) {
      set({ currentNodeId: selected.nextNodeId });
    } else {
      get().endDialogue();
    }
  },

  advanceDialogue: () => {
    const { currentTreeId, currentNodeId } = get();
    if (!currentTreeId || !currentNodeId) return;
    const allTrees = [...get().tempTrees, ...SEED_DIALOGUES];
    const tree = allTrees.find((t) => t.id === currentTreeId);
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

  registerTempTree: (tree) => {
    set((s) => ({ tempTrees: [...s.tempTrees, tree] }));
  },

  clearTempTrees: () => {
    set({ tempTrees: [] });
  },
}));
