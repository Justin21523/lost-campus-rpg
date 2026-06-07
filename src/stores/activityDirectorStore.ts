import { create } from 'zustand';
import type { ValidatedActivityDirectorOutput } from '../types/activityDirector';

// Phase 83 — display state for the LLM Activity Director. Holds the current
// suggestion + intro/result commentary for the UI. Never holds (or can affect)
// any game state, score, or reward.

interface ActivityDirectorState {
  enabled: boolean; // attempt the LLM (else fallback only)
  inFlight: boolean;
  suggestion: ValidatedActivityDirectorOutput | null;
  introNarration: string | null; // kept after starting, for the briefing
  resultCommentary: string | null;
  setEnabled: (b: boolean) => void;
  setInFlight: (b: boolean) => void;
  setSuggestion: (s: ValidatedActivityDirectorOutput | null) => void;
  setIntroNarration: (s: string | null) => void;
  setResultCommentary: (s: string | null) => void;
  clear: () => void;
}

export const useActivityDirectorStore = create<ActivityDirectorState>((set) => ({
  enabled: true,
  inFlight: false,
  suggestion: null,
  introNarration: null,
  resultCommentary: null,
  setEnabled: (b) => set({ enabled: b }),
  setInFlight: (b) => set({ inFlight: b }),
  setSuggestion: (s) => set({ suggestion: s }),
  setIntroNarration: (s) => set({ introNarration: s }),
  setResultCommentary: (s) => set({ resultCommentary: s }),
  clear: () => set({ suggestion: null, introNarration: null, resultCommentary: null, inFlight: false }),
}));
