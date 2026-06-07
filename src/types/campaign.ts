// Phase 56 — LLM Campaign Director. Advisory only: analyses progress + world state
// and suggests the next content pack. Never generates or applies content.

export interface CampaignAnalysis {
  playerLevel: number;
  completedQuests: number;
  activeQuests: number;
  discoveredAreas: number;
  totalAreas: number;
  recruitedYokai: number;
  defeatedBosses: string[];
  openThreadCounts: Record<string, number>;
  biomeCoverage: Record<string, number>;
  contentDensity: Record<string, number>;
  worldSummaryText: string;
}

export type RecommendedContentType = 'worldPack' | 'indoor' | 'outdoor';

export interface CampaignPlanDraft {
  nextRecommendedContentType: RecommendedContentType;
  reason: string;
  suggestedBiome: string;
  suggestedLevelRange: { min: number; max: number };
  suggestedQuestTheme: string;
  suggestedYokaiRoles: string[];
  suggestedBossType: string;
  suggestedWorldPackPrompt: string;
  contentBudgetRecommendation: Record<string, number>;
  risks: string[];
  needsReview: true;
}
