export type ItemType = 'Key' | 'Consumable' | 'Material' | 'QuestItem';

export interface Item {
  id: string;
  name: string;
  type: ItemType;
  description: string;
  consumable: boolean;      // [NEW] 是否為消耗品
  battleUsable: boolean;    // [NEW] 是否可在戰鬥中使用
  effectDescription?: string; // [NEW] 使用後的簡短效果描述
}