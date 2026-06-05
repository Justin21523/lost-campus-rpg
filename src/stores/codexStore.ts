import { create } from 'zustand';
import type { YokaiCodexGenerationResult } from '../types/llm';

export type LLMCodexDraftEntry = YokaiCodexGenerationResult;

interface CodexState {
  unlockedYokaiIds: string[];
  // Runtime-only LLM drafts — not saved to localStorage.
  llmDrafts: Record<string, LLMCodexDraftEntry>;
  unlockYokai: (yokaiId: string) => void;
  setUnlockedYokaiIds: (yokaiIds: string[]) => void;
  isUnlocked: (yokaiId: string) => boolean;
  reset: () => void;
  setLLMDraft: (yokaiId: string, draft: LLMCodexDraftEntry) => void;
  clearLLMDraft: (yokaiId: string) => void;
}

export const useCodexStore = create<CodexState>((set, get) => ({
  unlockedYokaiIds: [],
  llmDrafts: {},
  unlockYokai: (yokaiId) => set((state) => {
    if (state.unlockedYokaiIds.includes(yokaiId)) return state;
    return { unlockedYokaiIds: [...state.unlockedYokaiIds, yokaiId] };
  }),
  setUnlockedYokaiIds: (yokaiIds) => set({ unlockedYokaiIds: [...new Set(yokaiIds)] }),
  isUnlocked: (yokaiId) => get().unlockedYokaiIds.includes(yokaiId),
  reset: () => set({ unlockedYokaiIds: [] }),
  setLLMDraft: (yokaiId, draft) => set((s) => ({
    llmDrafts: { ...s.llmDrafts, [yokaiId]: draft },
  })),
  clearLLMDraft: (yokaiId) => set((s) => {
    const next = { ...s.llmDrafts };
    delete next[yokaiId];
    return { llmDrafts: next };
  }),
}));
