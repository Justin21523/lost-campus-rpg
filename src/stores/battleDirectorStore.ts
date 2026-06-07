import { create } from 'zustand';

// Phase 75 — display state for the LLM Battle Director. Holds the current flavor
// dialogue for the overlay. Never holds (or can affect) any game state.

export interface DirectorDialogue {
  key: number;
  speaker: string;
  lines: string[];
  modelName: string; // 'fallback' when the LLM was unavailable
}

let dialogueSeq = 0;
export const nextDialogueKey = (): number => (dialogueSeq += 1);

export type DirectorFrequency = 'low' | 'normal' | 'high';
export type DirectorTone = 'heroic' | 'dramatic' | 'comedic' | 'tense';

interface BattleDirectorState {
  // ── Player-tunable settings (Phase 76) ───────────────────────────────
  active: boolean;              // master switch — off = no flavor, no events
  enabled: boolean;             // attempt the LLM at all (else fallback only)
  tone: DirectorTone;           // desired flavour tone passed to the LLM
  frequency: DirectorFrequency; // cadence of per-round enemy-intent lines
  allowEvents: boolean;         // let validated events apply system effects
  // ── Runtime display state ────────────────────────────────────────────
  currentDialogue: DirectorDialogue | null;
  lastNarrative: string | null;
  inFlight: boolean;
  setActive: (b: boolean) => void;
  setEnabled: (b: boolean) => void;
  setTone: (t: DirectorTone) => void;
  setFrequency: (f: DirectorFrequency) => void;
  setAllowEvents: (b: boolean) => void;
  setDialogue: (d: DirectorDialogue | null) => void;
  setNarrative: (s: string | null) => void;
  setInFlight: (b: boolean) => void;
  clear: () => void;
}

export const useBattleDirectorStore = create<BattleDirectorState>((set) => ({
  active: true,
  enabled: true,
  tone: 'heroic',
  frequency: 'normal',
  allowEvents: true,
  currentDialogue: null,
  lastNarrative: null,
  inFlight: false,
  setActive: (b) => set({ active: b }),
  setEnabled: (b) => set({ enabled: b }),
  setTone: (t) => set({ tone: t }),
  setFrequency: (f) => set({ frequency: f }),
  setAllowEvents: (b) => set({ allowEvents: b }),
  setDialogue: (d) => set({ currentDialogue: d }),
  setNarrative: (s) => set({ lastNarrative: s }),
  setInFlight: (b) => set({ inFlight: b }),
  clear: () => set({ currentDialogue: null, lastNarrative: null, inFlight: false }),
}));
