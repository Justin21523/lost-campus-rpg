import { create } from 'zustand';
import type { CampaignPlanDraft } from '../types/campaign';

// Phase 56 — the World Pack Generator's shared form fields live here so the
// Campaign Director can prefill them (Send Plan → Generator) without a
// setState-in-effect. Mode-specific fields stay local to the panel.

export type GenMode = 'worldPack' | 'indoor' | 'outdoor';

interface GeneratorFormState {
  mode: GenMode;
  designPrompt: string;
  targetBiome: string;
  recommendedLevel: number;
  setMode: (m: GenMode) => void;
  setDesignPrompt: (s: string) => void;
  setTargetBiome: (s: string) => void;
  setRecommendedLevel: (n: number) => void;
  /** Seed the form from a Campaign Director plan. */
  applyCampaignPlan: (plan: CampaignPlanDraft) => void;
}

export const useGeneratorFormStore = create<GeneratorFormState>((set) => ({
  mode: 'worldPack',
  designPrompt: '',
  targetBiome: 'campus',
  recommendedLevel: 5,
  setMode: (mode) => set({ mode }),
  setDesignPrompt: (designPrompt) => set({ designPrompt }),
  setTargetBiome: (targetBiome) => set({ targetBiome }),
  setRecommendedLevel: (recommendedLevel) => set({ recommendedLevel }),
  applyCampaignPlan: (plan) =>
    set({
      mode: plan.nextRecommendedContentType ?? 'worldPack',
      designPrompt: plan.suggestedWorldPackPrompt,
      targetBiome: plan.suggestedBiome,
      recommendedLevel: Math.max(1, Math.min(50, plan.suggestedLevelRange?.min ?? 5)),
    }),
}));
