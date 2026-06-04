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
  }
];
