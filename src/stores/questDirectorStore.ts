import { create } from 'zustand';

// Phase 95 — auto Quest Director config. Drives QuestDirectorController, which keeps
// the Quest Board topped up with level-appropriate generated quests (LLM first,
// template fallback). Mirrors activityAutoStore (Phase 94): only config persists; the
// runtime refill bookkeeping stays in memory. No source files are written.

const STORAGE_KEY = 'lost-yokai-quest-director-v1';

export interface QuestDirectorConfig {
  enabled: boolean;           // master switch
  targetAvailable: number;    // keep at least this many offered (NotStarted generated) quests
  maxActiveGenerated: number; // cap on accepted (InProgress generated) quests
  checkIntervalSec: number;   // refill check cadence
  useLLM: boolean;            // try the local model first (falls back to templates on failure)
  levelWindow: number;        // ± band around player level for difficulty hints
}

const DEFAULTS: QuestDirectorConfig = {
  enabled: true,
  targetAvailable: 4,
  maxActiveGenerated: 6,
  checkIntervalSec: 90,
  useLLM: true,
  levelWindow: 3,
};

function load(): QuestDirectorConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const p = JSON.parse(raw) as Partial<QuestDirectorConfig>;
    return {
      enabled: p.enabled !== false,
      targetAvailable: typeof p.targetAvailable === 'number' ? Math.max(0, Math.min(12, p.targetAvailable)) : DEFAULTS.targetAvailable,
      maxActiveGenerated: typeof p.maxActiveGenerated === 'number' ? Math.max(0, Math.min(20, p.maxActiveGenerated)) : DEFAULTS.maxActiveGenerated,
      checkIntervalSec: typeof p.checkIntervalSec === 'number' ? Math.max(15, p.checkIntervalSec) : DEFAULTS.checkIntervalSec,
      useLLM: p.useLLM !== false,
      levelWindow: typeof p.levelWindow === 'number' ? Math.max(0, Math.min(20, p.levelWindow)) : DEFAULTS.levelWindow,
    };
  } catch {
    return DEFAULTS;
  }
}

interface QuestDirectorState extends QuestDirectorConfig {
  // Runtime (not persisted).
  busy: boolean;
  lastRefillAt: number;

  setEnabled: (v: boolean) => void;
  setConfig: (patch: Partial<QuestDirectorConfig>) => void;
  setBusy: (v: boolean) => void;
  noteRefill: () => void;
  reset: () => void;
}

export const useQuestDirectorStore = create<QuestDirectorState>((set, get) => ({
  ...load(),
  busy: false,
  lastRefillAt: 0,

  setEnabled: (v) => set({ enabled: v }),
  setConfig: (patch) => set({
    targetAvailable: patch.targetAvailable !== undefined ? Math.max(0, Math.min(12, Math.round(patch.targetAvailable))) : get().targetAvailable,
    maxActiveGenerated: patch.maxActiveGenerated !== undefined ? Math.max(0, Math.min(20, Math.round(patch.maxActiveGenerated))) : get().maxActiveGenerated,
    checkIntervalSec: patch.checkIntervalSec !== undefined ? Math.max(15, Math.round(patch.checkIntervalSec) || get().checkIntervalSec) : get().checkIntervalSec,
    useLLM: patch.useLLM !== undefined ? patch.useLLM : get().useLLM,
    levelWindow: patch.levelWindow !== undefined ? Math.max(0, Math.min(20, Math.round(patch.levelWindow))) : get().levelWindow,
  }),
  setBusy: (v) => set({ busy: v }),
  noteRefill: () => set({ lastRefillAt: Date.now() }),
  reset: () => set({ ...DEFAULTS, busy: false, lastRefillAt: 0 }),
}));

// Persist config only.
let lastSerialized = '';
useQuestDirectorStore.subscribe((s) => {
  const cfg: QuestDirectorConfig = {
    enabled: s.enabled, targetAvailable: s.targetAvailable, maxActiveGenerated: s.maxActiveGenerated,
    checkIntervalSec: s.checkIntervalSec, useLLM: s.useLLM, levelWindow: s.levelWindow,
  };
  const serialized = JSON.stringify(cfg);
  if (serialized === lastSerialized) return;
  lastSerialized = serialized;
  try { localStorage.setItem(STORAGE_KEY, serialized); } catch { /* ignore */ }
});
