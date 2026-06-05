// Phase 31 — Yokai model/visual replacement profile.
// All yokai currently render as primitive stubs; this profile carries the stub
// display data plus the hooks needed to swap in a real model later.

export type YokaiPlaceholderModelType = 'sphere' | 'capsule' | 'box' | 'cone' | 'octahedron';

export type YokaiModelStatus = 'stub' | 'inProgress' | 'ready' | 'needsRigging';

export type YokaiShadowMode = 'none' | 'cast' | 'receive' | 'both';

export interface YokaiModelProfile {
  id: string;
  placeholderModelType: YokaiPlaceholderModelType;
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
  shadowMode?: YokaiShadowMode;
  modelStatus: YokaiModelStatus;
  // Phase 42: when modelStatus === 'ready', the real GLB to render (see MODEL_ASSETS).
  modelAssetId?: string;
  notes?: string;
  replacementNotes?: string;
}
