import type { SpiritTribe, SpiritRole, SpiritRarityTier, SpiritStats } from './spirit';

// Phase 57 — the validated LLM output for one designed spirit species.
export interface GeneratedSpiritDesign {
  id: string;
  name: string;
  tribe: SpiritTribe;
  rank: string;
  roles: SpiritRole[];
  rarityTier: SpiritRarityTier;
  biomeTags: string[];
  personalityTags: string[];
  baseStats: SpiritStats;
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
