export interface Area {
  id: string;
  name: string;
  description: string;
  connectedAreas: string[];
  spawnPoint: { x: number; y: number; z: number };
  unlockCondition?: {
    type: 'questCompleted' | 'hasItem';
    targetId: string;
  };
  recommendedLevel?: number;
  mapPosition?: { x: number; y: number };
  ambientTheme?: string;
}