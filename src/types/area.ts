export interface Area {
  id: string;
  name: string;
  description: string;
  connectedAreas: string[];
  spawnPoint: { x: number; y: number; z: number };
  unlockCondition?: {          // [NEW]
    type: 'questCompleted' | 'hasItem';
    targetId: string;
  };
}