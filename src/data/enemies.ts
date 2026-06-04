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
  yokai_receipt_sprite_placeholder: {
    displayName: 'Receipt Sprite',
    playerSkillName: 'Ledger Flash',
    maxHp: 48,
    attack: 9,
    defense: 3,
    lootItemId: 'item_bean_bun',
    expReward: 70,
  },
  yokai_shadow_moth_placeholder: {
    displayName: 'Shadow Moth',
    playerSkillName: 'Lantern Sweep',
    maxHp: 58,
    attack: 11,
    defense: 4,
    lootItemId: 'item_herbal_tea',
    expReward: 95,
  },
  yokai_gate_lurker_placeholder: {
    displayName: 'Gate Lurker',
    playerSkillName: 'Keyring Flash',
    maxHp: 52,
    attack: 10,
    defense: 4,
    lootItemId: 'item_rice_cracker_pack',
    expReward: 85,
  },
  yokai_root_murmur_placeholder: {
    displayName: 'Root Murmur',
    playerSkillName: 'Field Pulse',
    maxHp: 46,
    attack: 8,
    defense: 5,
    lootItemId: 'item_field_herb_bundle',
    expReward: 75,
  },
  yokai_puddle_peeper_placeholder: {
    displayName: 'Puddle Peeper',
    playerSkillName: 'Shell Glint',
    maxHp: 42,
    attack: 8,
    defense: 3,
    lootItemId: 'item_smooth_shell',
    expReward: 72,
  },
  yokai_stream_tap_placeholder: {
    displayName: 'Stream Tap',
    playerSkillName: 'Harbor Pulse',
    maxHp: 50,
    attack: 9,
    defense: 4,
    lootItemId: 'item_harbor_rope_tag',
    expReward: 88,
  },
  yokai_moss_pebble_placeholder: {
    displayName: 'Moss Pebble',
    playerSkillName: 'Ridge Knock',
    maxHp: 55,
    attack: 10,
    defense: 6,
    lootItemId: 'item_mountain_stone_shard',
    expReward: 92,
  },
  yokai_archivist_shade_placeholder: {
    displayName: 'Archivist Shade',
    playerSkillName: 'Catalog Burst',
    maxHp: 72,
    attack: 13,
    defense: 5,
    lootItemId: 'item_research_notes',
    expReward: 130,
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
  boss_forest_stump_placeholder: {
    displayName: 'Forest Stump Sentinel',
    playerSkillName: 'Survey Burst',
    maxHp: 95,
    attack: 13,
    defense: 6,
    lootItemId: 'item_forest_survey_notes',
    expReward: 180,
  },
};
