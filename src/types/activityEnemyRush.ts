import type { Vec3, ActivityOutcome } from './activity';

// Phase 79 — Enemy Rush activity types. Friendlies (player + ally yokai) defeat
// waves of spawning enemies for score within a time limit. Simplified activity
// combat (hp + attack cooldown + contact damage), not the full battle system.
// All numbers are system-controlled; the LLM only fills the reserved result
// fields in a later phase.

export interface RushScoreRules {
  normal: number; // points per normal kill
  elite: number; // points per elite kill
  comboStep: number; // bonus per combo step: (combo-1)*comboStep
}

export interface RushComboRules {
  windowMs: number; // consecutive kills within this window keep the combo alive
}

export interface EnemyRushConfig {
  id: string;
  arenaConfigId: string;
  durationSeconds: number;
  enemySpawnPoints: Vec3[];
  maxActiveEnemies: number;
  spawnIntervalSeconds: number;
  enemyPoolIds: string[];
  eliteEnemyPoolIds: string[];
  eliteChance: number; // 0..1
  scoreRules: RushScoreRules;
  comboRules: RushComboRules;
  friendlyAttackRange: number; // metres
  friendlyAttackCooldownMs: number;
  friendlyDamageScale: number; // damage = stats.attack * scale
  enemyAttackRange: number;
  enemyAttackCooldownMs: number;
  moveSpeed: number; // metres/sec for both sides
  enemyHpScale: number; // scales getEnemyStats().maxHp down so kills happen
}

export interface RushParticipantState {
  hp: number;
  maxHp: number;
  position: Vec3;
  alive: boolean;
  attackCooldownMs: number;
  kills: number;
  score: number;
  combo: number;
  maxCombo: number;
  lastKillAt: number; // race elapsed-ms of the last kill (for combo window)
  attackDamage: number;
}

export interface ActiveEnemy {
  id: string;
  definitionId: string;
  isElite: boolean;
  hp: number;
  maxHp: number;
  position: Vec3;
  alive: boolean;
  attackCooldownMs: number;
  color: string;
  displayName: string;
  scoreValue: number;
  attack: number;
}

export interface EnemyRushState {
  configId: string;
  byParticipant: Record<string, RushParticipantState>;
  enemies: ActiveEnemy[];
  spawnTimerMs: number;
  nextEnemySeq: number;
  elapsedMs: number;
  totalKills: number;
  result: EnemyRushResult | null;
}

export interface EnemyRushResult {
  ranking: string[]; // participantIds, winner-first
  scores: Record<string, number>;
  kills: Record<string, number>;
  totalKills: number;
  playerOutcome: ActivityOutcome;
  // Reserved for the future LLM rush director (undefined this phase):
  llmIntroLine?: string;
  llmResultCommentary?: string;
  rivalTauntLines?: string[];
}

export interface RushInput {
  attack: boolean; // one-shot focus attack request
}
