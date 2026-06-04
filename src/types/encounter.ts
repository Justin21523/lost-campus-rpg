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
  | 'PlayerDefend'
  | 'PlayerItem'
  | 'EnemyAttack'
  | 'Analyze';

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
}
