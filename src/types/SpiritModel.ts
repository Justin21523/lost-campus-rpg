// Phase 31 — Spirit model/visual replacement profile.
// All spirit currently render as primitive stubs; this profile carries the stub
// display data plus the hooks needed to swap in a real model later.

export type SpiritPlaceholderModelType = 'sphere' | 'capsule' | 'box' | 'cone' | 'octahedron';

export type SpiritModelStatus = 'stub' | 'inProgress' | 'ready' | 'needsRigging';

export type SpiritShadowMode = 'none' | 'cast' | 'receive' | 'both';

export interface SpiritModelProfile {
  id: string;
  placeholderModelType: SpiritPlaceholderModelType;
  placeholderColor: string;
  placeholderScale: number;
  placeholderLabel: string;
  // ── Future model replacement hooks (data only; no loader yet) ──
  futureModelPath?: string;
  futureTexturePath?: string;
  futureAnimationSetId?: string;
  modelScale?: number;
  modelOffset?: [number, number, number];
  modelRotation?: [number, number, number];
  colliderProfileId?: string;
  shadowMode?: SpiritShadowMode;
  modelStatus: SpiritModelStatus;
  // Phase 42: when modelStatus === 'ready', the real GLB to render (see MODEL_ASSETS).
  modelAssetId?: string;
  notes?: string;
  replacementNotes?: string;
}
