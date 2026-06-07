import type { YokaiStats, YokaiRole } from './yokai';
import type { RaceState } from './activityRace';
import type { EnemyRushState } from './activityEnemyRush';
import type { CollectionRushState } from './activityCollection';
import type { HideSeekState } from './activityHideSeek';
import type { DefenseState } from './activityDefense';

// Phase 77 — Random Activity core data model. This phase defines the extensible
// framework for location-based mini-games (race, enemyRush, defenseZone, ...).
// IMPORTANT: all rules, scoring, win/lose and rewards are SYSTEM-controlled.
// The LLM (future phase) may only supply narration/dialogue/suggestions that pass
// a validator — it can never mutate any field defined here.

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

// ── Enums / unions ───────────────────────────────────────────────────────────

export type ActivityType =
  | 'race'
  | 'itemRace'
  | 'enemyRush'
  | 'defenseZone'
  | 'collectionRush'
  | 'hideAndSeek'
  | 'puzzleSprint'
  | 'dispatchChallenge'
  | 'bossPreparation';

export type ActivityStatus =
  | 'inactive'
  | 'available'
  | 'preparing'
  | 'running'
  | 'resolving'
  | 'completed'
  | 'failed'
  | 'cancelled';

export type ActivityObjectiveType =
  | 'reachFinishLine'
  | 'defeatEnemies'
  | 'collectItems'
  | 'protectTarget'
  | 'surviveTime'
  | 'findTarget'
  | 'completeCheckpoints'
  | 'solvePuzzle'
  | 'scorePoints'; // Phase 102

export type ActivityRewardType =
  | 'item'
  | 'exp'
  | 'friendshipExp'
  | 'yokaiExp'
  | 'unlockFlag';

export type ActivityTriggerType = 'random' | 'interaction' | 'quest' | 'scheduled' | 'debug';

export type ActivityParticipantType =
  | 'player'
  | 'playerYokai'
  | 'npcYokai'
  | 'enemyYokai'
  | 'npc';

export type ActivityParticipantState = 'idle' | 'active' | 'finished' | 'eliminated';

export type ActivityOutcome = 'win' | 'lose' | 'draw' | 'cancelled';

// ── Definition (static, authored content) ────────────────────────────────────

export interface ActivityDefinition {
  id: string;
  title: string;
  description: string;
  activityType: ActivityType;
  zoneId: string;
  recommendedLevel: number;
  durationSeconds: number;
  minParticipants: number;
  maxParticipants: number;
  allowedYokaiRoles: YokaiRole[]; // empty = any role
  objectiveIds: string[];
  rewardIds: string[];
  triggerRuleId: string;
  arenaConfigId: string;
  llmDirectorEnabled: boolean; // hook only this phase; director arrives in a later phase
  tags: string[];
  raceConfigId?: string; // Phase 78 — set for race-type activities
  rushConfigId?: string; // Phase 79 — set for enemyRush-type activities
  collectionConfigId?: string; // Phase 80 — set for collectionRush-type activities
  hideSeekConfigId?: string; // Phase 80 — set for hideAndSeek-type activities
  defenseConfigId?: string; // Phase 81 — set for defenseZone-type activities
  // Phase 84 — authored fallback narration shown without the LLM director.
  fallbackIntroText?: string;
  fallbackResultText?: string;
}

// ── Participant (runtime) ────────────────────────────────────────────────────

export interface ActivityParticipant {
  participantId: string;
  participantType: ActivityParticipantType;
  yokaiInstanceId?: string; // player-owned roster instance, when applicable
  yokaiDefinitionId?: string;
  displayName: string;
  teamId: string;
  roleTags: string[];
  stats: YokaiStats;
  currentPosition: Vec3;
  activityState: ActivityParticipantState;
  score: number;
  isControlledByPlayer: boolean;
  isControlledByAI: boolean;
  aiProfileId?: string; // references AI_PROFILES (src/data/battleAI.ts)
  color: string; // stub marker color
}

// ── Objective (runtime, system-tracked) ──────────────────────────────────────

export interface ActivityObjective {
  id: string;
  objectiveType: ActivityObjectiveType;
  description: string;
  targetValue: number;
  currentValue: number;
  isCompleted: boolean;
  // Phase 102 — optional editor metadata (not all consumed by the sims yet).
  timeLimitSeconds?: number;
  requiredCheckpointIds?: string[];
  requiredTargetIds?: string[];
}

// ── Reward (system-granted only) ─────────────────────────────────────────────

export interface ActivityReward {
  id: string;
  rewardType: ActivityRewardType;
  itemId?: string;
  exp?: number;
  friendshipExp?: number;
  yokaiExp?: number;
  unlockFlag?: string;
  quantity: number;
}

// ── Score / log ──────────────────────────────────────────────────────────────

export interface ActivityScoreState {
  scores: Record<string, number>; // participantId → score
  leaderboard: string[]; // participantIds, best-first
}

export interface ActivityLogEntry {
  id: string;
  message: string;
  timestamp: number;
  generatedBy?: 'system' | 'llm';
}

// ── Result (system-resolved) ─────────────────────────────────────────────────

export interface ActivityResult {
  activityInstanceId: string;
  definitionId: string;
  outcome: ActivityOutcome;
  ranking: string[]; // participantIds, winner-first
  rewards: ActivityReward[]; // rewards actually granted
  scoreSummary: Record<string, number>;
  narrativeSummary: string;
  llmGeneratedSummary?: string; // populated by the future activity director only
  completedAt: number;
}

// ── Instance (runtime, the live activity) ────────────────────────────────────

export interface ActivityInstance {
  instanceId: string;
  definitionId: string;
  status: ActivityStatus;
  zoneId: string;
  startedAt: number | null;
  endsAt: number | null;
  participants: ActivityParticipant[];
  scoreState: ActivityScoreState;
  objectiveProgress: ActivityObjective[];
  eventLog: ActivityLogEntry[];
  result: ActivityResult | null;
  arenaConfigId: string;
  rewardIds: string[];
  raceState?: RaceState; // Phase 78 — present for race activities
  rushState?: EnemyRushState; // Phase 79 — present for enemyRush activities
  collectionState?: CollectionRushState; // Phase 80 — present for collectionRush activities
  hideSeekState?: HideSeekState; // Phase 80 — present for hideAndSeek activities
  defenseState?: DefenseState; // Phase 81 — present for defenseZone activities
  simpleState?: SimpleActivityState; // Phase 98 — puzzleSprint / dispatchChallenge / bossPreparation
}

// Phase 98 — lightweight timed-score simulation shared by the three activity types that
// previously had no gameplay. Passive score from party stats + player input (Space) build
// toward a target before the clock runs out.
export interface SimpleActivityState {
  elapsedMs: number;
  durationMs: number;
  score: number;
  target: number;
  label: string;
}

// ── Trigger rule (how an activity becomes available) ─────────────────────────

export interface ActivityTriggerRule {
  id: string;
  zoneId: string;
  triggerType: ActivityTriggerType;
  probability: number; // 0..1
  cooldownSeconds: number;
  requiredQuestIds: string[];
  requiredWorldFlags: string[];
  requiredPlayerLevel: number;
}

// ── Arena config (spatial layout, all stubs this phase) ──────────────────────

export interface ActivityArenaConfig {
  id: string;
  zoneId: string;
  bounds: { center: Vec3; size: Vec3 };
  startPositions: Vec3[];
  finishLinePosition?: Vec3;
  checkpointPositions: Vec3[];
  itemSpawnPoints: Vec3[];
  enemySpawnPoints: Vec3[];
  hazardZones: { center: Vec3; size: Vec3 }[];
  safeZones: { center: Vec3; size: Vec3 }[];
  // Phase 102 — extra editor-placeable points (all optional → runtime-safe). The live
  // simulations don't read all of these yet; they are saved as editor data + visualised and
  // round-trip via project export, ready for future sim wiring.
  eliteEnemySpawnPoints?: Vec3[];
  scoreMarkers?: Vec3[];
  repairPoints?: Vec3[];
  guardPoints?: Vec3[];
  rareCollectiblePoints?: Vec3[];
  trapItemPoints?: Vec3[];
  collectionItemPositions?: Vec3[];
  hintZones?: Vec3[];
  searchRadiusMarkers?: Vec3[];
  sealPoints?: Vec3[];
  cluePoints?: Vec3[];
  enemyGuardPoints?: Vec3[];
  bossGatePosition?: Vec3;
  debugLabel: string;
}

// ── Save slice ───────────────────────────────────────────────────────────────

export interface ActivitySaveData {
  completedActivityIds: string[];
  activityHistory: ActivityResult[];
}
