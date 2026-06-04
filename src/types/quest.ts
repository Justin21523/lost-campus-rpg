export type QuestStatus = 'NotStarted' | 'InProgress' | 'Completed' | 'Failed';

export interface QuestObjective {
  id: string;
  description: string;
  isCompleted: boolean;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  objectives: QuestObjective[];
  rewards: string[]; // Item IDs
  status: QuestStatus;
}