import type { StatusEffect, StatusKind } from './encounter';
import type { BattleRewardSummary } from './encounter';
import type { YokaiTribe, YokaiElement } from './yokai';

// Phase 67 — Battle Core Architecture.
// A new, extensible turn-based battle model that supports multiple participants
// per side (slot-based), distinct from the legacy single-enemy `encounterStore`.
// Animation/LLM are intentionally out of scope here; this is the stable state
// machine + data model only.

// Lifecycle of a single battle.
export type BattleState =
  | 'idle'
  | 'starting'
  | 'playerTurn'
  | 'enemyTurn'
  | 'resolvingAction'
  | 'resolvingDialogue'
  | 'won'
  | 'lost'
  | 'escaped';

export type BattleSide = 'player' | 'enemy';

// Defensive stance chosen by the Defend action.
export type GuardType = 'defend' | 'focusGuard' | 'counter';

// Core combat stats a participant fights with.
export interface BattleStats {
  attack: number;
  defense: number;
  spirit: number;
  speed: number;
}

// One fighter on the field. The player side is built from the active party
// (real roster instances); the enemy side from encounter enemy ids.
export interface BattleParticipant {
  battleId: string;            // unique within this battle (e.g. "p0", "e1")
  yokaiInstanceId?: string;    // roster instance id (player side) when available
  yokaiDefinitionId: string;   // yokai definition / enemy id
  side: BattleSide;
  slotId: number;              // 0-based slot within the side
  displayName: string;
  level: number;
  currentHp: number;
  maxHp: number;
  currentGuard: number;        // remaining guard charges (cosmetic/extensible)
  maxGuard: number;
  specialGauge: number;        // 0..maxSpecialGauge; full = special ready
  maxSpecialGauge: number;
  stats: BattleStats;
  skillIds: string[];          // ids into the CORE_BATTLE_SKILLS catalog
  passiveIds: string[];        // reserved for a future passive phase
  cooldowns: Record<string, number>; // skillId → turns remaining (Phase 69)
  statusEffects: StatusEffect[];
  isDefending: boolean;        // true for the turn after a Defend action
  guardType: GuardType | null; // which defensive stance is active
  counterStance?: boolean;     // Phase 70: counterattacks after being hit
  protectedByBattleId?: string | null; // Phase 70: redirect the next hit to this guardian
  isAlive: boolean;
  isBoss?: boolean;            // Phase 68: boss enemies use a larger slot/scale
  threat?: number;             // Phase 74: aggro the enemy AI targets by (players)
  bossPhase?: number;          // Phase 74: current boss phase (1-based)
  roles?: string[];            // Phase 74: yokai roles (threat/AI hints)
  behaviorProfileId?: string;  // Phase 92: explicit AI profile (editor encounter slot)
  portraitProfileId?: string;
  modelProfileId?: string;
  color: string;               // stub portrait/marker color
  tribe?: YokaiTribe;
  element?: YokaiElement;      // Phase 98 — precise battle element (else derived from tribe)
  befriended?: boolean;        // Phase 99 — left battle by being recruited (not defeated)
}

// Phase 68 — battle formation & placement. A slot is a fixed battle position;
// participants are placed onto slots by their `slotId` index.
export interface BattleSlot {
  id: string;
  side: BattleSide;
  row: number;                       // 0 = front, 1 = back, …
  column: number;                    // 0-based across the row
  position: [number, number, number]; // world position in the battle scene
  rotation: [number, number, number]; // facing
  allowedRoleTags: string[];         // reserved: restrict which yokai may occupy
  isSupportSlot: boolean;
  isBossSlot: boolean;
}

export interface BattleFormation {
  id: string;
  name: string;
  side: BattleSide;
  slots: BattleSlot[];
}

// The standard set of formations the battle core ships with.
export interface BattleFormationPreset {
  threePlayerSlots: BattleFormation;
  fivePlayerSlots: BattleFormation;
  threeEnemySlots: BattleFormation;
  bossWithMinions: BattleFormation;
}

export type BattleActionType =
  | 'basicAttack'
  | 'skill'
  | 'defend'
  | 'specialMove'
  | 'item'
  | 'switchYokai'
  | 'escape'
  | 'befriend'
  | 'wait';

// A single resolved decision for one actor.
export interface BattleAction {
  id: string;
  actorBattleId: string;
  actionType: BattleActionType;
  skillId?: string;
  targetBattleIds: string[];
  itemId?: string;
  guardType?: GuardType;
  metadata?: Record<string, unknown>;
}

export type BattleSkillType =
  | 'physicalAttack'
  | 'spiritAttack'
  | 'heal'
  | 'buff'
  | 'debuff'
  | 'shield'
  | 'guardBreak'
  | 'charge'
  | 'special'
  | 'support';

export type BattleTargetType =
  | 'singleEnemy'
  | 'allEnemies'
  | 'singleAlly'
  | 'allAllies'
  | 'self'
  | 'randomEnemy';

// A prototype, original battle skill (no official names/assets).
export interface BattleSkill {
  id: string;
  name: string;
  description: string;
  skillType: BattleSkillType;
  targetType: BattleTargetType;
  power: number;             // damage/heal magnitude (0 for pure utility)
  cost: number;              // special-gauge cost (special moves spend 100)
  specialGaugeGain: number;  // gauge granted to the caster on use
  cooldown: number;          // turns; 0 = none
  animationKey: string;      // stub key for a future animation pipeline
  effectKey: string;         // stub key for a future VFX pipeline
  tags: string[];
  // Phase 100 — optional status the skill may inflict on the damage target(s).
  inflicts?: { kind: StatusKind; chance: number; turns: number; magnitude?: number };
}

// Outcome handed back to the rest of the game when a battle ends.
export interface BattleResult {
  winner: BattleSide | 'none';
  rewards: BattleRewardSummary | null;
  defeatedEnemies: string[];        // enemy definition ids that fell
  expGained: number;
  friendshipGained: number;
  discoveredYokaiIds: string[];
  questProgressEvents: string[];
}

export interface BattleLogEntry {
  id: string;
  turnNumber: number;
  speakerId?: string;
  message: string;
  actionSummary?: string;
  timestamp: number;
  // Phase 75: provenance for LLM-generated flavor lines.
  generatedBy?: 'llm';
  modelName?: string;
  needsReview?: boolean;
}

// Per-battle rules toggles.
// Phase 100 — non-defeat-all victory conditions.
export type BattleWinCondition =
  | { type: 'defeatAll' }
  | { type: 'surviveTurns'; turns: number }   // win once you outlast N rounds
  | { type: 'protectLead' };                  // lose if your lead fighter falls

export interface BattleConfig {
  maxPlayerSlots: number;
  maxEnemySlots: number;
  allowSwitching: boolean;
  allowItems: boolean;
  allowEscape: boolean;
  enableDialogue: boolean;
  enableLLMSuggestions: boolean;
  winCondition?: BattleWinCondition; // default: defeatAll
}

// Parameters to start a battle. `primaryEnemyId` is the single real enemy id
// for a normal encounter (drives the reward pipeline); debug battles may omit it.
export interface BattleStartParams {
  playerParticipants: BattleParticipant[];
  enemyParticipants: BattleParticipant[];
  config?: Partial<BattleConfig>;
}

export const DEFAULT_BATTLE_CONFIG: BattleConfig = {
  maxPlayerSlots: 4,
  maxEnemySlots: 4,
  allowSwitching: true,
  allowItems: true,
  allowEscape: true,
  enableDialogue: true,
  enableLLMSuggestions: false,
};

export const SPECIAL_GAUGE_MAX = 100;
