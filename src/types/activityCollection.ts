import type { Vec3, ActivityOutcome } from './activity';

// Phase 80 — Collection Rush types. Friendlies (player + ally yokai) auto-collect
// timed collectibles for score; rare worth more, traps penalise/slow, explorer
// roles get a bonus. All numbers are system-controlled; the LLM only fills the
// reserved result fields in a later phase.

export type CollectibleKind = 'normal' | 'rare' | 'trap' | 'bonusTime' | 'friendshipOrb';

export interface Collectible {
  id: string;
  kind: CollectibleKind;
  position: Vec3;
  value: number; // score delta (negative for trap)
  color: string;
  collected: boolean;
}

export interface CollectionScoreRules {
  normal: number;
  rare: number;
  trap: number; // negative
  bonusTime: number;
  friendshipOrb: number;
}

export interface CollectionRushConfig {
  id: string;
  arenaConfigId: string;
  durationSeconds: number;
  spawnArea: { center: Vec3; radius: number };
  maxActiveItems: number;
  spawnIntervalSeconds: number;
  initialItems: number;
  kindWeights: Record<CollectibleKind, number>;
  collectRadius: number;
  moveSpeed: number;
  scoreRules: CollectionScoreRules;
  trapSlowMs: number;
  trapSlowFactor: number; // speedModifier while slowed (e.g. 0.5)
  bonusTimeSeconds: number; // timer extension when a bonusTime item is collected
  explorerBonusMult: number; // score multiplier for explorer/scout/collector roles
}

export interface CollectionParticipantState {
  position: Vec3;
  score: number;
  collected: number;
  speedModifier: number;
  slowUntilMs: number;
  friendshipOrbs: number;
  isExplorer: boolean;
}

export interface CollectionRushState {
  configId: string;
  byParticipant: Record<string, CollectionParticipantState>;
  items: Collectible[];
  spawnTimerMs: number;
  nextItemSeq: number;
  elapsedMs: number;
  addedTimeMs: number; // accumulated bonus-time extensions
  result: CollectionRushResult | null;
}

export interface CollectionRushResult {
  ranking: string[]; // participantIds, winner-first
  scores: Record<string, number>;
  collected: Record<string, number>;
  playerOutcome: ActivityOutcome;
  // Reserved for the future LLM director (undefined this phase):
  llmIntroLine?: string;
  llmResultCommentary?: string;
  rivalTauntLines?: string[];
}

export interface CollectionInput {
  dash: boolean;
}
