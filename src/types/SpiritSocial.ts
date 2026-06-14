// Phase 34 — Spirit discovery / friendship / recruitment (v2) types.

export type SpiritDiscoveryStatus =
  | 'undiscovered'
  | 'seen'
  | 'discovered'
  | 'befriended'
  | 'recruited';

export type SpiritFriendshipRank =
  | 'stranger'
  | 'acquaintance'
  | 'friend'
  | 'closeFriend'
  | 'partner';

export interface SpiritDiscoveryState {
  spiritId: string;
  status: SpiritDiscoveryStatus;
}

export interface SpiritFriendshipState {
  spiritId: string;
  level: number; // 0..100
  rank: SpiritFriendshipRank;
}

export interface SpiritRecruitmentState {
  spiritId: string;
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
  spiritId: string;
  foodItemId?: string;
  delta: number;
}

export interface RecruitmentRule {
  spiritId: string;
  friendshipThreshold: number;
  requiredQuestIds?: string[];
  requiredItemIds?: string[];
  requiredPlayerLevel?: number;
  battleWinRequired?: boolean;
  specialConditionTags?: string[];
}

export type SpiritDiscoveryMethod =
  | 'field'
  | 'exploration'
  | 'quest'
  | 'battle'
  | 'event'
  | 'ability'
  | 'conditional';

export interface DiscoveryRule {
  spiritId: string;
  method: SpiritDiscoveryMethod;
  conditionTags?: string[];
  hint?: string;
}

export type RecruitmentResult = 'success' | 'failed' | 'requirementNotMet' | 'alreadyRecruited';

export interface RecruitmentOutcome {
  spiritId: string;
  result: RecruitmentResult;
  message: string;
  unmet?: string[];
}

// ── Rank thresholds & helper ──────────────────────────────────────────────────
export const RANK_THRESHOLDS: Array<{ rank: SpiritFriendshipRank; min: number }> = [
  { rank: 'partner', min: 90 },
  { rank: 'closeFriend', min: 70 },
  { rank: 'friend', min: 40 },
  { rank: 'acquaintance', min: 20 },
  { rank: 'stranger', min: 0 },
];

export const BEFRIEND_LEVEL = 40; // reaching this auto-marks discovery 'befriended'

export function rankFromLevel(level: number): SpiritFriendshipRank {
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
