import type { Vec3, ActivityOutcome } from './activity';

// Phase 78 — Yokai Race activity types. The race is simulated as 1-D progress
// along a polyline (start → checkpoints → finish), interpolated to 3-D for
// rendering. All numbers are system-controlled; the LLM only fills the reserved
// result fields in a later phase.

export type RaceItemKind = 'speedBoost' | 'slowTrap' | 'shield' | 'confuseCloud';

export interface RaceItemEffect {
  magnitude: number; // additive to speedModifier (e.g. +0.6 boost, -0.4 slow)
  expiresAt: number; // race elapsed-ms when this effect ends
  source: string; // tag (zone key / item kind) to avoid duplicate stacking
}

export interface RaceParticipantState {
  currentCheckpointIndex: number;
  lap: number;
  raceProgress: number; // metres along the full (multi-lap) path
  finishTime: number | null; // race elapsed-ms at finish, else null
  currentSpeed: number; // metres/sec actually moved last tick
  speedModifier: number; // derived multiplier (1 = normal)
  cruiseSpeed: number; // base m/s derived from the yokai speed stat
  laneOffsetX: number; // sideways lane offset for rendering
  activeItemEffects: RaceItemEffect[];
  heldItem: RaceItemKind | null;
  shielded: boolean;
  collectedBoxes: number[]; // item-box indices already collected
}

export interface RaceActivityConfig {
  id: string;
  trackId: string;
  arenaConfigId: string;
  checkpointIds: string[]; // informational
  speedBoostZones: Vec3[];
  slowZones: Vec3[];
  itemBoxPositions: Vec3[];
  lapCount: number;
  allowItems: boolean;
  allowObstacles: boolean;
  zoneRadius: number;
  baseSpeed: number; // metres/sec base cruise speed
}

export interface ProjectedMarker {
  trackDistance: number; // distance along a single lap
  radius: number;
}

export interface RaceState {
  configId: string;
  trackPath: Vec3[]; // start → checkpoints → finish (one lap)
  segmentLengths: number[];
  checkpointDistances: number[]; // cumulative distance at each checkpoint (one lap)
  singleLapLength: number;
  trackLength: number; // singleLapLength * lapCount
  lapCount: number;
  boostZones: ProjectedMarker[];
  slowZones: ProjectedMarker[];
  itemBoxes: ProjectedMarker[];
  byParticipant: Record<string, RaceParticipantState>;
  finishedOrder: string[];
  elapsedMs: number;
  allowItems: boolean;
  result: RaceActivityResult | null;
}

export interface RaceActivityResult {
  ranking: string[]; // participantIds, winner-first
  finishTimes: Record<string, number | null>;
  playerOutcome: ActivityOutcome;
  // Reserved for the future LLM race director (undefined this phase):
  llmIntroLine?: string;
  llmResultCommentary?: string;
  rivalTauntLines?: string[];
}

export interface RaceInput {
  throttle: boolean;
  useItem: boolean;
}
