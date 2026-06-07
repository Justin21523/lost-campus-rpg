import type { YokaiTribe, YokaiRole, YokaiRarityTier, YokaiStats } from './yokai';

// Phase 57 — the validated LLM output for one designed yokai species.
export interface GeneratedYokaiDesign {
  id: string;
  name: string;
  tribe: YokaiTribe;
  rank: string;
  roles: YokaiRole[];
  rarityTier: YokaiRarityTier;
  biomeTags: string[];
  personalityTags: string[];
  baseStats: YokaiStats;
  growthProfileId: string;
  skillIds: string[];
  passiveAbilityIds: string[];
  friendshipProfileId: string;
  dispatchProfileId: string;
  modelAssetId: string;
  behavior: 'friendly' | 'hostile';
  recommendedLevel: number;
  codex: { shortDescription: string; discoveryHint: string; habitatTags: string[] };
  verificationStatus: 'Speculative';
  isLLMCreated: true;
  needsReview: true;
}
