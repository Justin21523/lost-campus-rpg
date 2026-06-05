import type { QuestCategory, QuestYokaiReward, YokaiQuestCondition } from './yokaiQuest';

export type QuestStatus = 'NotStarted' | 'InProgress' | 'Completed' | 'Failed';

export interface QuestObjective {
  id: string;
  description: string;
  isCompleted: boolean;
  // Phase 39: if present, this objective auto-tracks from yokai system state.
  yokaiCondition?: YokaiQuestCondition;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  objectives: QuestObjective[];
  rewards: string[]; // Item IDs
  status: QuestStatus;
  // Phase 39: categorisation + yokai-flavoured rewards granted on completion.
  category?: QuestCategory;
  yokaiRewards?: QuestYokaiReward[];
}
