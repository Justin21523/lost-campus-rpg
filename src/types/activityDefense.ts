import type { Vec3, ActivityOutcome } from './activity';
import type { ActiveEnemy } from './activityEnemyRush';

// Phase 81 — Defense Zone types. The player + friendly yokai defend a core with HP
// against waves of enemies. Role bonuses (tank/healer/guardian/attacker/scout)
// shape the fight. Simplified activity combat (reuses the rush ActiveEnemy). All
// numbers are system-controlled; the LLM only fills the reserved result fields in
// a later phase.

export interface DefenseRoleBonuses {
  tauntRadius: number; // enemies within this of a tank target the tank
  repairPerSec: number; // core HP healed per second per living healer
  guardianReduction: number; // 0..1 core-damage reduction while a guardian lives
  attackerMult: number; // attack damage multiplier for attacker-role friendlies
}

export interface DefenseZoneConfig {
  id: string;
  arenaConfigId: string;
  coreHp: number;
  corePosition: Vec3;
  waveCount: number;
  enemiesPerWave: number;
  spawnPoints: Vec3[];
  enemyPoolIds: string[];
  eliteEnemyPoolIds: string[];
  eliteChance: number;
  waveIntervalSeconds: number; // gap before the next wave when not yet cleared
  durationSeconds: number; // survival fallback win condition
  repairAllowed: boolean;
  buildableTraps: boolean; // placeholder this phase
  enemyHpScale: number;
  moveSpeed: number;
  enemyCoreDamage: number;
  enemyAttackCooldownMs: number;
  enemyAttackRange: number;
  friendlyAttackRange: number;
  friendlyAttackCooldownMs: number;
  friendlyDamageScale: number;
  roleBonuses: DefenseRoleBonuses;
}

export interface DefenseParticipantState {
  position: Vec3;
  hp: number;
  maxHp: number;
  alive: boolean;
  attackCooldownMs: number;
  kills: number;
  attackDamage: number;
  isTank: boolean;
  isHealer: boolean;
  isGuardian: boolean;
  isAttacker: boolean;
  isScout: boolean;
}

export interface DefenseState {
  configId: string;
  coreHp: number;
  coreMaxHp: number;
  corePosition: Vec3;
  byParticipant: Record<string, DefenseParticipantState>;
  enemies: ActiveEnemy[];
  waveCount: number;
  waveIndex: number; // 0-based current wave
  wavesSpawned: number;
  wavesCleared: number;
  waveTimerMs: number; // counts toward the next wave
  nextWaveDirection: string;
  nextSpawnSeq: number;
  elapsedMs: number;
  totalKills: number;
  result: DefenseResult | null;
}

export interface DefenseResult {
  wavesCleared: number;
  waveCount: number;
  coreHpRemaining: number;
  totalKills: number;
  playerOutcome: ActivityOutcome;
  // Reserved for the future LLM director (undefined this phase):
  llmIntroLine?: string;
  llmResultCommentary?: string;
  rivalTauntLines?: string[];
}

export interface DefenseInput {
  attack: boolean; // one-shot focus attack request
}
