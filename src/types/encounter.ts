export type BattlePhase = 'None' | 'PlayerTurn' | 'EnemyTurn' | 'Victory' | 'Defeat' | 'Fled';

export interface EncounterRule {
  id: string;
  triggerAreaId: string;
  enemyYokaiId: string;
  encounterChance: number; // 0.0 to 1.0
  isBoss: boolean;
}