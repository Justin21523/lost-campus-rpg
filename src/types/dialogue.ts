export interface DialogueNode {
  id: string;
  speaker: string;
  text: string;
  nextNodeId?: string | null;
  choices?: DialogueChoice[];
}

export interface DialogueTree {
  id: string;
  rootNodeId: string;
  nodes: Record<string, DialogueNode>;
}

// Discriminated union — each condition type carries its own required fields
export type DialogueCondition =
  | { type: 'hasItem'; targetId: string }
  | { type: 'questInProgress'; targetId: string }
  | { type: 'questCompleted'; targetId: string }
  | { type: 'objectiveCompleted'; questId: string; objectiveId: string }
  | { type: 'doorUnlocked'; doorId: string }
  | { type: 'codexDiscovered'; yokaiId: string }
  | { type: 'worldFlagSet'; flag: string };

export type DialogueEffect =
  | { type: 'addItem'; itemId: string }
  | { type: 'updateObjective'; questId: string; objectiveId: string }
  | { type: 'startQuest'; questId: string }
  | { type: 'discoverYokai'; yokaiId: string }
  | { type: 'setWorldFlag'; flag: string }
  | { type: 'completeQuest'; questId: string };

export interface DialogueChoice {
  id: string;
  text: string;
  nextNodeId: string | null;
  condition?: DialogueCondition;
  effect?: DialogueEffect;
}
