export interface PlayerStats {
  maxHp: number;
  attack: number;
  defense: number;
}

export interface YokaiStats {
  yokaiId: string;
  friendshipExp: number;
  friendshipLevel: FriendshipLevel;
  partnerExp: number;
}

export interface LevelCurve {
  baseExpToNextLevel: number;
  expPerLevelMultiplier: number;
  baseMaxHp: number;
  maxHpPerLevel: number;
  baseAttack: number;
  attackPerLevel: number;
  baseDefense: number;
  defensePerTwoLevels: number;
}

export type FriendshipLevel = 'Stranger' | 'Acquaintance' | 'Friend' | 'Partner';

export interface ExperienceReward {
  sourceId: string;
  sourceType: 'battle' | 'quest';
  amount: number;
}
