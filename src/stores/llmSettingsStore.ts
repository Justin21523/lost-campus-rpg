import { create } from 'zustand';

// Phase C2 — settings for the LLM backend + autonomous world generation. The base URL is
// read by llmService (so you can repoint the adapter at a different llama.cpp/Qwen server),
// and the auto-generate flag/interval drive the AutoGenerationDriver mounted in App.

const STORAGE_KEY = 'lost-yokai-llm-settings-v1';

export interface LLMSettings {
  baseUrl: string;        // adapter base (default '/api/llm' dev proxy)
  autoGenerate: boolean;  // periodically generate + apply the next region
  intervalSec: number;    // cadence for auto-generation
  populateYokai: boolean; // design native yokai for each generated region
  yokaiLimit: number;     // cap unique yokai designs per region (local-model friendly)
  // Phase 97: global "LLM takeover" — when on AND backend online, every generative
  // system (quests / dialogue / battle / activity / world) is driven by the LLM.
  takeover: boolean;
}

const DEFAULTS: LLMSettings = {
  baseUrl: '/api/llm',
  autoGenerate: false,
  intervalSec: 180,
  populateYokai: true,
  yokaiLimit: 6,
  takeover: false,
};

function load(): LLMSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const p = JSON.parse(raw) as Partial<LLMSettings>;
    return {
      baseUrl: typeof p.baseUrl === 'string' && p.baseUrl ? p.baseUrl : DEFAULTS.baseUrl,
      autoGenerate: p.autoGenerate === true,
      intervalSec: typeof p.intervalSec === 'number' ? Math.max(30, p.intervalSec) : DEFAULTS.intervalSec,
      populateYokai: p.populateYokai !== false,
      yokaiLimit: typeof p.yokaiLimit === 'number' ? Math.max(0, Math.min(20, p.yokaiLimit)) : DEFAULTS.yokaiLimit,
      takeover: p.takeover === true,
    };
  } catch {
    return DEFAULTS;
  }
}

interface LLMSettingsState extends LLMSettings {
  online: boolean; // Phase 97: backend reachable (runtime, not persisted)
  setBaseUrl: (v: string) => void;
  setAutoGenerate: (v: boolean) => void;
  setIntervalSec: (v: number) => void;
  setPopulateYokai: (v: boolean) => void;
  setYokaiLimit: (v: number) => void;
  setTakeover: (v: boolean) => void;
  setOnline: (v: boolean) => void;
  reset: () => void;
}

export const useLLMSettingsStore = create<LLMSettingsState>((set) => ({
  ...load(),
  online: false,
  setBaseUrl: (v) => set({ baseUrl: v.trim() || DEFAULTS.baseUrl }),
  setAutoGenerate: (v) => set({ autoGenerate: v }),
  setIntervalSec: (v) => set({ intervalSec: Math.max(30, Math.round(v) || DEFAULTS.intervalSec) }),
  setPopulateYokai: (v) => set({ populateYokai: v }),
  setYokaiLimit: (v) => set({ yokaiLimit: Math.max(0, Math.min(20, Math.round(v) || 0)) }),
  setTakeover: (v) => set({ takeover: v }),
  setOnline: (v) => set({ online: v }),
  reset: () => set({ ...DEFAULTS }),
}));

// Phase 97 — single source of truth: LLM is "active" (takes over) only when the user
// enabled takeover AND the backend is reachable. Read by every generative subsystem.
export function isLlmActive(): boolean {
  const s = useLLMSettingsStore.getState();
  return s.takeover && s.online;
}

let lastSerialized = JSON.stringify(load());
useLLMSettingsStore.subscribe((s) => {
  const data: LLMSettings = { baseUrl: s.baseUrl, autoGenerate: s.autoGenerate, intervalSec: s.intervalSec, populateYokai: s.populateYokai, yokaiLimit: s.yokaiLimit, takeover: s.takeover };
  const serialized = JSON.stringify(data);
  if (serialized === lastSerialized) return;
  lastSerialized = serialized;
  try { localStorage.setItem(STORAGE_KEY, serialized); } catch { /* ignore */ }
});

// Plain getter for non-React modules (llmService) — always current.
export function getLLMBaseUrl(): string {
  return useLLMSettingsStore.getState().baseUrl || DEFAULTS.baseUrl;
}
