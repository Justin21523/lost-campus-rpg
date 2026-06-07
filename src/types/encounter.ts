import type { YokaiTribe } from './yokai';

export type BattlePhase =
  | 'None'
  | 'PlayerTurn'
  | 'Resolving'
  | 'EnemyTurn'
  | 'Victory'
  | 'Defeat'
  | 'Fled';

export type BattleAction = 'Attack' | 'Skill' | 'Defend' | 'Item' | 'Analyze' | 'Run';

export type BattleVisualEventType =
  | 'None'
  | 'PlayerAttack'
  | 'PlayerSkill'
  | 'PlayerSoultimate'
  | 'PlayerDefend'
  | 'PlayerItem'
  | 'EnemyAttack'
  | 'Analyze';

// Lines an enemy can say during battle. Each array is a random-pick pool.
export interface EnemySpeechDef {
  onBattleStart?: string[];
  onPlayerAttack?: string[];   // triggered ~60% of the time when hit
  onEnemyAttack?: string[];    // triggered ~80% of the time when attacking
  onPhaseTwoEnter?: string[];  // boss only
  onPhaseThreeEnter?: string[]; // boss only
  onDefeat?: string[];
}

// Damage values from the most recent exchange — consumed by floater UI.
export interface LastDamageResult {
  playerDealt: number;  // damage dealt to the enemy this exchange
  enemyDealt: number;   // damage dealt to the player side this exchange
}

export interface EncounterRule {
  id: string;
  triggerAreaId: string;
  enemyYokaiId: string;
  encounterChance: number; // 0.0 to 1.0
  isBoss: boolean;
}

export type BossPhase = 1 | 2 | 3;

export interface BossEncounter {
  id: string;
  enemyYokaiId: string;
  displayName: string;
  triggerAreaId: string;
  prerequisiteQuestId: string;
  completionQuestId: string;
  completionObjectiveId: string;
  unlockAreaId: string;
  phaseTwoHpPercent: number;
  phaseThreeHpPercent: number;
}

// Phase 62 — battle status effects. DoT/debuffs ride the enemy; buffs ride party
// members. `magnitude` is damage-per-turn (burn/poison/regen), absorb amount
// (shield), or a percentage like 0.3 for attackUp/defenseUp/defenseDown.
export type StatusKind =
  | 'burn' | 'poison'         // damage-over-time (on the enemy)
  | 'defenseDown' | 'stun'    // debuffs (on the enemy)
  | 'attackUp' | 'defenseUp' | 'regen' | 'shield' // buffs (on party members)
  // Phase 100 — control statuses.
  | 'freeze' | 'sleep'        // incapacitate: skip the turn
  | 'silence' | 'confuse';    // silence: no skills · confuse: may hit the wrong target

export interface StatusEffect {
  kind: StatusKind;
  turns: number;       // remaining turns
  magnitude: number;
  sourceName?: string;
}

// Phase 41 — a yokai (or fallback researcher) fighting on the wheel.
export interface BattleMember {
  instanceId: string;          // roster instance id, or '__player__' for the fallback
  yokaiId: string;
  name: string;
  level: number;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  spirit: number;
  speed: number;
  soul: number;                // 0..SOUL_MAX; full = Soultimate ready
  sp: number;                  // Phase 62: skill points (spent on learned skills)
  maxSp: number;
  guarding: boolean;
  fainted: boolean;
  color: string;               // stub color for the UI
  soultimateSkillId: string | null;
  learnedSkillIds: string[];   // Phase 62: battle-usable learned skills
  cooldowns: Record<string, number>; // Phase 62: skillId → turns remaining
  statuses: StatusEffect[];    // Phase 62: active buffs
  roles: string[];
  tribe?: YokaiTribe;
}

export interface BattleState {
  playerHp: number;
  playerMaxHp: number;
  playerDefending: boolean;
  enemyHp: number;
  enemyMaxHp: number;
  bossPhase: BossPhase | null;
  visualEventId: number;
  visualEventType: BattleVisualEventType;
  battleLog: string[];
  rewardItemId: string | null;
  rewardSummary: BattleRewardSummary | null;
  // Phase 41: party battle state. `members` array order IS the wheel; the front
  // line is the first BATTLE_FRONT_LINE living members.
  members: BattleMember[];
  enemyName: string;
  // Phase 62: status effects currently afflicting the enemy (burn/poison/defenseDown/stun).
  enemyStatuses: StatusEffect[];
  // Damage values from the latest exchange — drives floating damage numbers in the UI.
  lastDamageResult: LastDamageResult | null;
}

export interface BattleRewardSummary {
  enemyName: string;
  expGained: number;
  friendshipGained: number;
  codexDiscovered: boolean;
  itemRewardId: string | null;
  dailyWinProgress: {
    currentCount: number;
    targetCount: number;
    completed: boolean;
  } | null;
  // Phase 43: a wild yokai befriended you after the battle.
  befriended?: boolean;
  befriendedName?: string;
  // Phase 59: party members that levelled up from this battle (for the victory screen).
  levelUps?: BattleLevelUpSummary[];
}

export interface BattleLevelUpSummary {
  name: string;
  fromLevel: number;
  toLevel: number;
  learnedSkillNames: string[];
}
