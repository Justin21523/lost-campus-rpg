import { create } from 'zustand';
import type { ActivityTriggerType } from '../types/activity';

// Phase 94 — ambient mini-game director. Config for the non-visual
// ActivityAutoTriggerController, which periodically (and randomly) rolls the
// activities eligible in the current zone and opens their pre-game briefing
// (startActivity → 'preparing'), so mini-games show up on their own during free
// roam. Only the config persists; the per-activity cooldown bookkeeping is
// in-memory (resets each session). No source files are written.

const STORAGE_KEY = 'lost-yokai-activity-auto-v1';

export interface ActivityAutoConfig {
  enabled: boolean;                        // master switch
  checkIntervalSec: number;                // how often a roll is attempted
  spawnChance: number;                     // 0..1 chance a given check tries to fire anything
  minGapSec: number;                       // global minimum seconds between two auto-fires
  ambientTriggerTypes: ActivityTriggerType[]; // which trigger-rule types count as "ambient"
}

const DEFAULTS: ActivityAutoConfig = {
  enabled: true,
  checkIntervalSec: 60,
  spawnChance: 0.5,
  minGapSec: 240,
  // Seed + editor activities default to 'debug'; 'random'/'scheduled' are the
  // explicitly-ambient kinds. 'interaction'/'quest' are excluded (those want a
  // world trigger / quest gate, not an ambient pop).
  ambientTriggerTypes: ['random', 'scheduled', 'debug'],
};

const TRIGGER_TYPES: ActivityTriggerType[] = ['random', 'interaction', 'quest', 'scheduled', 'debug'];

function load(): ActivityAutoConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const p = JSON.parse(raw) as Partial<ActivityAutoConfig>;
    return {
      enabled: p.enabled !== false,
      checkIntervalSec: typeof p.checkIntervalSec === 'number' ? Math.max(10, p.checkIntervalSec) : DEFAULTS.checkIntervalSec,
      spawnChance: typeof p.spawnChance === 'number' ? Math.max(0, Math.min(1, p.spawnChance)) : DEFAULTS.spawnChance,
      minGapSec: typeof p.minGapSec === 'number' ? Math.max(0, p.minGapSec) : DEFAULTS.minGapSec,
      ambientTriggerTypes: Array.isArray(p.ambientTriggerTypes)
        ? p.ambientTriggerTypes.filter((t): t is ActivityTriggerType => TRIGGER_TYPES.includes(t as ActivityTriggerType))
        : DEFAULTS.ambientTriggerTypes,
    };
  } catch {
    return DEFAULTS;
  }
}

interface ActivityAutoState extends ActivityAutoConfig {
  // Runtime bookkeeping (not persisted).
  cooldowns: Record<string, number>; // activity def id → last auto-fired epoch ms
  lastFiredAt: number;               // epoch ms of the most recent auto-fire (any activity)

  setEnabled: (v: boolean) => void;
  setConfig: (patch: Partial<ActivityAutoConfig>) => void;
  toggleTriggerType: (t: ActivityTriggerType) => void;
  noteFired: (defId: string) => void;
  reset: () => void;
}

export const useActivityAutoStore = create<ActivityAutoState>((set) => ({
  ...load(),
  cooldowns: {},
  lastFiredAt: 0,

  setEnabled: (v) => set({ enabled: v }),
  setConfig: (patch) => set((s) => ({
    checkIntervalSec: patch.checkIntervalSec !== undefined ? Math.max(10, Math.round(patch.checkIntervalSec) || s.checkIntervalSec) : s.checkIntervalSec,
    spawnChance: patch.spawnChance !== undefined ? Math.max(0, Math.min(1, patch.spawnChance)) : s.spawnChance,
    minGapSec: patch.minGapSec !== undefined ? Math.max(0, Math.round(patch.minGapSec)) : s.minGapSec,
  })),
  toggleTriggerType: (t) => set((s) => ({
    ambientTriggerTypes: s.ambientTriggerTypes.includes(t)
      ? s.ambientTriggerTypes.filter((x) => x !== t)
      : [...s.ambientTriggerTypes, t],
  })),
  noteFired: (defId) => set((s) => ({ cooldowns: { ...s.cooldowns, [defId]: Date.now() }, lastFiredAt: Date.now() })),
  reset: () => set({ ...DEFAULTS, cooldowns: {}, lastFiredAt: 0 }),
}));

// Persist config only (runtime cooldowns stay in memory).
let lastSerialized = '';
useActivityAutoStore.subscribe((s) => {
  const cfg: ActivityAutoConfig = {
    enabled: s.enabled, checkIntervalSec: s.checkIntervalSec, spawnChance: s.spawnChance,
    minGapSec: s.minGapSec, ambientTriggerTypes: s.ambientTriggerTypes,
  };
  const serialized = JSON.stringify(cfg);
  if (serialized === lastSerialized) return;
  lastSerialized = serialized;
  try { localStorage.setItem(STORAGE_KEY, serialized); } catch { /* ignore */ }
});
