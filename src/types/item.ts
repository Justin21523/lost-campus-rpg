export type ItemType = 'Key' | 'Consumable' | 'Material' | 'QuestItem';

export interface Item {
  id: string;
  name: string;
  type: ItemType;
  description: string;
}