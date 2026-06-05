import type { YokaiRole } from './yokai';

// Phase 37 — Yokai dispatch / assignment system.

export type DispatchTaskType =
  | 'exploration'
  | 'combat'
  | 'collection'
  | 'investigation'
  | 'support'
  | 'bossPrep';

// A mission is in progress until its timer elapses (ready), then claimed.
export type DispatchStatus = 'inProgress' | 'ready' | 'claimed';

export interface DispatchRequirement {
  requiredLevel: number;
  requiredRoles: YokaiRole[];
  slots: number;
}

export interface DispatchItemReward {
  itemId: string;
  qty: number;
}

export interface DispatchReward {
  items?: DispatchItemReward[];
  exp?: number;
  friendshipExp?: number;
  codexClueYokaiIds?: string[];
}

export interface BossWeakeningEffect {
  bossId: string;
  weakenPercent?: number;   // 0..1 accumulated weakening
  revealFlags?: string[];   // world flags set when discovered
}

export interface DispatchQuestEffect {
  questId: string;
  objectiveId: string;
}

export interface DispatchTask {
  id: string;
  title: string;
  description: string;
  taskType: DispatchTaskType;
  targetZoneId: string;
  durationSeconds: number;
  requiredRoles: YokaiRole[];
  recommendedRoles: YokaiRole[];
  requiredLevel: number;
  slots?: number;                 // yokai needed (default 1)
  difficulty: number;             // 1..5
  rewards: DispatchReward;        // granted on success
  possibleBonusRewards?: DispatchReward;
  bonusChance?: number;           // 0..1 chance for the bonus rewards
  worldFlagRewards?: string[];
  questProgressEffects?: DispatchQuestEffect[];
  bossWeakeningEffects?: BossWeakeningEffect[];
  successBaseChance: number;      // 0..1
  onceOnly?: boolean;
  repeatable?: boolean;
}

export interface DispatchSlot {
  index: number;
  instanceId: string | null;
}

export interface ActiveDispatch {
  id: string;            // unique mission id
  taskId: string;
  instanceIds: string[];
  startedAt: number;     // epoch ms
  endsAt: number;        // epoch ms
}

export interface DispatchSuccessBreakdown {
  base: number;
  level: number;
  role: number;
  friendship: number;
  passive: number;
  difficulty: number;
}

export interface DispatchSuccessCalculation {
  chance: number;        // 0..1 clamped
  breakdown: DispatchSuccessBreakdown;
}

export interface DispatchResult {
  taskId: string;
  taskTitle: string;
  success: boolean;
  rolledChance: number;
  grantedItems: DispatchItemReward[];
  exp: number;
  friendshipExp: number;
  flags: string[];
  questEffects: DispatchQuestEffect[];
  bossWeakening: BossWeakeningEffect[];
  codexClues: string[];
  message: string;
}

export interface DispatchSaveData {
  missions: ActiveDispatch[];
  completedOnceTaskIds: string[];
  bossWeakening: Record<string, number>;
  // Phase 39: distinct task ids ever successfully claimed (for quest tracking).
  claimedTaskIds?: string[];
}
