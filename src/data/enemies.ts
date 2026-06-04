export interface EnemyStats {
  maxHp: number;
  attack: number;
  defense: number;
  lootItemId?: string;
  expReward: number;
}

export const SEED_ENEMIES: Record<string, EnemyStats> = {
  yokai_komasan_placeholder: { maxHp: 30, attack: 6, defense: 2, expReward: 50 },
  yokai_roughraff_placeholder: { maxHp: 45, attack: 10, defense: 4, lootItemId: 'item_chocolate_bar', expReward: 30 },
  yokai_jibanyan_placeholder: { maxHp: 35, attack: 8, defense: 3, expReward: 80 },
};
