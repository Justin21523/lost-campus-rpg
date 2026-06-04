export interface DialogueNode {
  id: string;
  speaker: string;
  text: string;
  nextNodeId: string | null;
}

export interface DialogueTree {
  id: string;
  rootNodeId: string;
  nodes: Record<string, DialogueNode>;
}