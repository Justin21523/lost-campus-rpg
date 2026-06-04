export interface DialogueNode {
  id: string;
  speaker: string;
  text: string;
  nextNodeId?: string | null;
  choices?: DialogueChoice[]; // [NEW] 若存在，則取代單一的 nextNodeId，改為讓玩家選擇
}
export interface DialogueTree {
  id: string;
  rootNodeId: string;
  nodes: Record<string, DialogueNode>;
}

// [UPDATE] 在檔案末尾新增以下型別，並更新 DialogueNode

export interface DialogueCondition {
  type: 'hasItem' | 'questInProgress' | 'questCompleted';
  targetId: string; // itemId 或 questId
}

export type DialogueEffect =
  | {
      type: 'addItem';
      itemId: string;
    }
  | {
      type: 'updateObjective';
      questId: string;
      objectiveId: string;
    };

export interface DialogueChoice {
  id: string;
  text: string;
  nextNodeId: string | null;
  condition?: DialogueCondition; // 若存在，需滿足條件才顯示此選項
  effect?: DialogueEffect;       // 選擇此選項後觸發的遊戲狀態改變
}
