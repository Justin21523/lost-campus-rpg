export interface NPCProfile {
  id: string;
  name: string;
  role: string;
  associatedYokaiId: string | null;
  dialogueTreeId: string | null;
  // Model-ready slot — mirrors the YokaiRenderer stub/ready pattern.
  // Set modelStatus to 'ready' and provide modelAssetId to load a GLB instead of the capsule stub.
  modelAssetId?: string;
  modelStatus?: 'stub' | 'ready';
  animation?: string; // Phase 102 — named GLB animation clip (idle/walk/…)
}