export interface PlayerStats {
  maxHp: number;
  attack: number;
  defense: number;
}

export type FriendshipLevel = 'Stranger' | 'Acquaintance' | 'Friend' | 'Partner';

export interface ExperienceReward {
  sourceId: string;
  sourceType: 'battle' | 'quest';
  amount: number;
}
