// Phase 31 — Yokai model/visual replacement profile.
// All yokai currently render as primitive stubs; this profile carries the stub
// display data plus the hooks needed to swap in a real model later.

export type YokaiPlaceholderModelType = 'sphere' | 'capsule' | 'box' | 'cone' | 'octahedron';

export type YokaiModelStatus = 'stub' | 'inProgress' | 'ready' | 'needsRigging';

export interface YokaiModelProfile {
  id: string;
  placeholderModelType: YokaiPlaceholderModelType;
  placeholderColor: string;
  placeholderScale: number;
  placeholderLabel: string;
  futureModelPath?: string;       // path to the self-made model when available
  futureAnimationSetId?: string;  // animation set to bind once the model is ready
  modelStatus: YokaiModelStatus;
  notes?: string;
}
