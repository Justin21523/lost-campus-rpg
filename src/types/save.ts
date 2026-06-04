import type { QuestStatus } from './quest'

export interface SaveData {
  playerName: string;
  currentAreaId: string;
  playerPosition: { x: number; y: number; z: number };
  inventory: Record<string, number>; // Item IDs
  questProgress: Record<string, QuestStatus>;
  codexProgress: string[]; // Yokai IDs
  lastSavedAt: string;
}