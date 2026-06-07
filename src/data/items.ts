import { Item } from '../types/item';

export const SEED_ITEMS: Item[] = [
  {
    id: 'item_rusty_key',
    name: 'Rusty Key',
    type: 'Key',
    description: 'An old, tarnished key. It might open the library door.',
    consumable: false,
    battleUsable: false
  },
  // [NEW] 恢復道具
  {
    id: 'item_chocolate_bar',
    name: 'Chocolate Bar',
    type: 'Consumable',
    description: 'Jibanyan\'s favorite snack. Restores a small amount of HP.',
    consumable: true,
    battleUsable: true,
    effectDescription: 'Restores 30 HP'
  },
  // [Phase 70] Battle-usable items
  {
    id: 'item_small_heal_snack',
    name: 'Small Heal Snack',
    type: 'Consumable',
    description: 'A quick snack that restores HP to one ally in battle.',
    consumable: true,
    battleUsable: true,
    effectDescription: 'Restores 40 HP'
  },
  {
    id: 'item_guard_charm',
    name: 'Guard Charm',
    type: 'Consumable',
    description: 'A protective charm that raises an ally\'s defense for a few turns.',
    consumable: true,
    battleUsable: true,
    effectDescription: 'Defense Up (2 turns)'
  },
  {
    id: 'item_gauge_candy',
    name: 'Gauge Candy',
    type: 'Consumable',
    description: 'A sweet that charges an ally\'s special gauge.',
    consumable: true,
    battleUsable: true,
    effectDescription: '+50 Special Gauge'
  },
  // [NEW] 任務獎勵物品
  {
    id: 'item_research_notes',
    name: 'Ancient Research Notes',
    type: 'QuestItem',
    description: 'Notes left by previous researchers. Unlocks new Codex entries.',
    consumable: false,
    battleUsable: false
  },
  {
    id: 'item_warden_seal',
    name: 'Warden Seal',
    type: 'Key',
    description: 'A prototype key item that proves the Old Library Warden was defeated.',
    consumable: false,
    battleUsable: false
  },
  {
    id: 'item_bean_bun',
    name: 'Bean Bun',
    type: 'Consumable',
    description: 'A warm street snack with a mild sweet filling. Restores a small amount of HP in battle.',
    consumable: true,
    battleUsable: true,
    effectDescription: 'Prototype food reward'
  },
  {
    id: 'item_rice_cracker_pack',
    name: 'Rice Cracker Pack',
    type: 'Consumable',
    description: 'A crisp snack sold near the school entrance. Useful as a simple prototype reward.',
    consumable: true,
    battleUsable: false,
    effectDescription: 'Prototype field snack'
  },
  {
    id: 'item_herbal_tea',
    name: 'Herbal Tea',
    type: 'Consumable',
    description: 'A forest-edge tea brewed from campus herbs. Used as a friendly quest reward.',
    consumable: true,
    battleUsable: false,
    effectDescription: 'Prototype comfort drink'
  },
  {
    id: 'item_storage_key',
    name: 'Storage Key',
    type: 'Key',
    description: 'A small key for the school entrance storage room.',
    consumable: false,
    battleUsable: false
  },
  {
    id: 'item_forest_pass',
    name: 'Forest Service Pass',
    type: 'Key',
    description: 'A temporary pass that opens the forest service gate.',
    consumable: false,
    battleUsable: false
  },
  {
    id: 'item_lost_student_badge',
    name: 'Lost Student Badge',
    type: 'QuestItem',
    description: 'A misplaced student badge found near the school entrance.',
    consumable: false,
    battleUsable: false
  },
  {
    id: 'item_shrine_offering_tag',
    name: 'Shrine Offering Tag',
    type: 'QuestItem',
    description: 'A plain wooden tag prepared for a campus shrine offering.',
    consumable: false,
    battleUsable: false
  },
  {
    id: 'item_forest_survey_notes',
    name: 'Forest Survey Notes',
    type: 'QuestItem',
    description: 'Notes about unusual movement at the edge of the campus forest.',
    consumable: false,
    battleUsable: false
  },
  {
    id: 'item_smooth_shell',
    name: 'Smooth Shell',
    type: 'Material',
    description: 'A pale shell found near the shoreline. It is used as a simple coast exploration reward.',
    consumable: false,
    battleUsable: false
  },
  {
    id: 'item_drift_bottle_note',
    name: 'Drift Bottle Note',
    type: 'QuestItem',
    description: 'A small note sealed in a bottle. The handwriting mentions the harbor route.',
    consumable: false,
    battleUsable: false
  },
  {
    id: 'item_harbor_rope_tag',
    name: 'Harbor Rope Tag',
    type: 'Material',
    description: 'A colored tag tied to old dock rope. It marks a safe loading route.',
    consumable: false,
    battleUsable: false
  },
  {
    id: 'item_mountain_stone_shard',
    name: 'Mountain Stone Shard',
    type: 'Material',
    description: 'A cold stone shard from a ridge marker. It hums faintly near high ground.',
    consumable: false,
    battleUsable: false
  },
  {
    id: 'item_field_herb_bundle',
    name: 'Field Herb Bundle',
    type: 'Material',
    description: 'A small bundle of field herbs gathered beside an irrigation channel.',
    consumable: false,
    battleUsable: false
  },
  {
    id: 'item_roadside_flare',
    name: 'Roadside Flare',
    type: 'Material',
    description: 'A used safety flare found near a blocked roadside marker.',
    consumable: false,
    battleUsable: false
  }
];
