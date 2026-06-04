export interface EnemyStats {
  displayName: string;
  playerSkillName: string;
  maxHp: number;
  attack: number;
  defense: number;
  lootItemId?: string;
  expReward: number;
}

export const SEED_ENEMIES: Record<string, EnemyStats> = {
  yokai_komasan_placeholder: {
    displayName: 'Courtyard Ember',
    playerSkillName: 'Campus Focus',
    maxHp: 30,
    attack: 6,
    defense: 2,
    expReward: 50,
  },
  yokai_roughraff_placeholder: {
    displayName: 'Alley Glitch',
    playerSkillName: 'Notebook Burst',
    maxHp: 45,
    attack: 10,
    defense: 4,
    lootItemId: 'item_chocolate_bar',
    expReward: 30,
  },
  yokai_jibanyan_placeholder: {
    displayName: 'Gate Spark',
    playerSkillName: 'Lantern Step',
    maxHp: 35,
    attack: 8,
    defense: 3,
    expReward: 80,
  },
  boss_old_library_warden_placeholder: {
    displayName: 'Old Library Warden',
    playerSkillName: 'Index Flare',
    maxHp: 120,
    attack: 12,
    defense: 5,
    lootItemId: 'item_warden_seal',
    expReward: 220,
  },
};
