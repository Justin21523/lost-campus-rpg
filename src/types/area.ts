export interface Area {
  id: string;
  name: string;
  description: string;
  connectedAreas: string[];
  spawnPoint: { x: number; y: number; z: number };
}