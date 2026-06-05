import type { YokaiRole } from './yokai';

// Phase 39 — declarative yokai-driven quest objective conditions & rewards.

export type YokaiQuestConditionType =
  | 'discoverYokai'
  | 'recruitYokai'
  | 'reachFriendshipLevel'
  | 'levelUpYokai'
  | 'assignYokaiToDispatch'
  | 'completeDispatchTask'
  | 'useYokaiRole'
  | 'defeatBossWithYokaiRole'
  | 'unlockBossWeakness'
  | 'bringCompanionYokai'
  | 'collectFoodForYokai'
  | 'completeFriendshipQuest';

// Flat optional fields keep authoring simple; each type reads the ones it needs.
export interface YokaiQuestCondition {
  type: YokaiQuestConditionType;
  count?: number;
  yokaiId?: string;
  role?: YokaiRole;
  level?: number;
  bossId?: string;
  weaknessId?: string;
  taskId?: string;
  itemId?: string;
  tag?: string;
  enemyId?: string;
}

export type QuestYokaiRewardType =
  | 'yokaiExp'
  | 'friendshipExp'
  | 'discoverYokai'
  | 'recruitBoost'
  | 'unlockDispatchTask'
  | 'unlockBossWeakness'
  | 'unlockArea'
  | 'unlockSkill'
  | 'codexClue';

export interface QuestYokaiReward {
  type: QuestYokaiRewardType;
  amount?: number;
  yokaiId?: string;
  bossId?: string;
  weaknessId?: string;
  taskId?: string;
  areaId?: string;
  skillId?: string;
  flag?: string;
}

export type QuestCategory =
  | 'main'
  | 'side'
  | 'friendship'
  | 'dispatch'
  | 'boss'
  | 'exploration'
  | 'daily';

export interface YokaiObjectiveProgress {
  current: number;
  target: number;
  done: boolean;
}
