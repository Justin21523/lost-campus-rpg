export type DailyQuestTaskType =
  | 'talkToNpc'
  | 'discoverYokai'
  | 'winBattle'
  | 'recruitYokai'
  | 'completeDispatch';

export interface DailyQuestRewardItem {
  itemId: string;
  quantity: number;
}

export interface DailyQuestFriendshipReward {
  yokaiId: string;
  amount: number;
}

export interface DailyQuestReward {
  exp?: number;
  items?: DailyQuestRewardItem[];
  friendship?: DailyQuestFriendshipReward[];
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  taskType: DailyQuestTaskType;
  targetCount: number;
  repeatable: boolean;
  reward: DailyQuestReward;
}

export interface DailyQuestProgress {
  currentCount: number;
  claimed: boolean;
}

export interface DailyQuestSaveState {
  lastDailyResetDate: string;
  progressByQuestId: Record<string, DailyQuestProgress>;
  // Phase 95: which pool quests were chosen for the current day (random daily slate).
  activeDailyIds?: string[];
}
