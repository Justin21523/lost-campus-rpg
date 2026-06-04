export type BattlePhase = 'None' | 'PlayerTurn' | 'EnemyTurn' | 'Victory' | 'Defeat' | 'Fled';

export type BattleAction = 'Attack' | 'Skill' | 'Defend' | 'Run';

export interface EncounterRule {
  id: string;
  triggerAreaId: string;
  enemyYokaiId: string;
  encounterChance: number; // 0.0 to 1.0
  isBoss: boolean;
}

export interface BattleState {
  playerHp: number;
  playerMaxHp: number;
  playerDefending: boolean;
  enemyHp: number;
  enemyMaxHp: number;
  battleLog: string[];
  rewardItemId: string | null;
}
