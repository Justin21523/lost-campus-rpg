// Phase 34 — Yokai discovery / friendship / recruitment (v2) types.

export type YokaiDiscoveryStatus =
  | 'undiscovered'
  | 'seen'
  | 'discovered'
  | 'befriended'
  | 'recruited';

export type YokaiFriendshipRank =
  | 'stranger'
  | 'acquaintance'
  | 'friend'
  | 'closeFriend'
  | 'partner';

export interface YokaiDiscoveryState {
  yokaiId: string;
  status: YokaiDiscoveryStatus;
}

export interface YokaiFriendshipState {
  yokaiId: string;
  level: number; // 0..100
  rank: YokaiFriendshipRank;
}

export interface YokaiRecruitmentState {
  yokaiId: string;
  recruited: boolean;
}

export type FriendshipActionType =
  | 'talk'
  | 'feed'
  | 'questComplete'
  | 'battleWin'
  | 'explore'
  | 'event';

export interface FriendshipAction {
  type: FriendshipActionType;
  yokaiId: string;
  foodItemId?: string;
  delta: number;
}

export interface RecruitmentRule {
  yokaiId: string;
  friendshipThreshold: number;
  requiredQuestIds?: string[];
  requiredItemIds?: string[];
  requiredPlayerLevel?: number;
  battleWinRequired?: boolean;
  specialConditionTags?: string[];
}

export type YokaiDiscoveryMethod =
  | 'field'
  | 'exploration'
  | 'quest'
  | 'battle'
  | 'event'
  | 'ability'
  | 'conditional';

export interface DiscoveryRule {
  yokaiId: string;
  method: YokaiDiscoveryMethod;
  conditionTags?: string[];
  hint?: string;
}

export type RecruitmentResult = 'success' | 'failed' | 'requirementNotMet' | 'alreadyRecruited';

export interface RecruitmentOutcome {
  yokaiId: string;
  result: RecruitmentResult;
  message: string;
  unmet?: string[];
}

// ── Rank thresholds & helper ──────────────────────────────────────────────────
export const RANK_THRESHOLDS: Array<{ rank: YokaiFriendshipRank; min: number }> = [
  { rank: 'partner', min: 90 },
  { rank: 'closeFriend', min: 70 },
  { rank: 'friend', min: 40 },
  { rank: 'acquaintance', min: 20 },
  { rank: 'stranger', min: 0 },
];

export const BEFRIEND_LEVEL = 40; // reaching this auto-marks discovery 'befriended'

export function rankFromLevel(level: number): YokaiFriendshipRank {
  return RANK_THRESHOLDS.find((r) => level >= r.min)?.rank ?? 'stranger';
}

// Default friendship deltas per action (foodGains in the profile may override feed).
export const FRIENDSHIP_GAINS = {
  talk: 4,
  feedFavorite: 15,
  feedNeutral: 6,
  feedDisliked: -4,
  questComplete: 25,
  event: 10,
  battleWinMin: 5,
  battleWinMax: 15,
} as const;
