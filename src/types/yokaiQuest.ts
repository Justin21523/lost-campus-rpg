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
  | 'completeFriendshipQuest'
  // Phase 98 — cross-system conditions (battle / exploration / activity / NPC).
  | 'defeatYokai'        // defeat N yokai in battle (or a specific enemyId)
  | 'visitArea'          // discover/reach an area (areaId)
  | 'completeActivity'   // win N mini-games (optionally of a given activityType)
  | 'talkToNpc'          // talk to a specific NPC (npcId)
  // Phase 101 — editor-authored quest objective conditions (flag / store driven).
  | 'collectItem'        // hold N of itemId (generic, any item)
  | 'inspectObject'      // inspect an object / exploration point (flag inspected_<objectId>)
  | 'defeatBoss'         // defeat a boss enemy (bossId / enemyId)
  | 'unlockDoor'         // a door is unlocked (doorId)
  | 'triggerEvent'       // an event fired (flag event_<eventId>)
  | 'reachLocation'      // reach a marked location (flag reached_<areaId/markerId>)
  | 'useTravelGate'      // use a travel gate (flag gate_used_<gateId>)
  | 'reachPlayerLevel'   // Phase 6a (POLI port) — player reaches level N (progressionStore.level)
  | 'earnCoins';         // Phase 7d — player holds N coins (walletStore.coins)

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
  tag?: string;       // visitArea: areaId · completeActivity: activityType · discoverYokai: biome/tag
  enemyId?: string;
  npcId?: string;     // talkToNpc
  // Phase 101 — editor objective targets.
  objectId?: string;  // inspectObject
  doorId?: string;    // unlockDoor
  eventId?: string;   // triggerEvent
  gateId?: string;    // useTravelGate
  areaId?: string;    // reachLocation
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
  | 'codexClue'
  | 'setWorldFlag'    // Phase 101 — set a world flag on completion (unlock hooks / chains)
  | 'coins';          // Phase 7d — grant coins to the wallet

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
  | 'daily'
  | 'activity'   // Phase 101 — editor categories
  | 'tutorial';

export interface YokaiObjectiveProgress {
  current: number;
  target: number;
  done: boolean;
}
