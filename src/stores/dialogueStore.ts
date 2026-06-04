import { create } from 'zustand';
import { SEED_DIALOGUES } from '../data/dialogues';

interface DialogueState {
  isActive: boolean;
  currentTreeId: string | null;
  currentNodeId: string | null;
  startDialogue: (treeId: string) => void;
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
  advanceDialogue: () => {
    const { currentTreeId, currentNodeId } = get();
    if (!currentTreeId || !currentNodeId) return;
    
    const tree = SEED_DIALOGUES.find(t => t.id === currentTreeId);
    const currentNode = tree?.nodes[currentNodeId];
    
    if (currentNode?.nextNodeId) {
      set({ currentNodeId: currentNode.nextNodeId });
    } else {
      get().endDialogue();
    }
  },
  endDialogue: () => {
    set({ isActive: false, currentTreeId: null, currentNodeId: null });
  }
}));