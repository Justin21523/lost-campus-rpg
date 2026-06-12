import { create } from 'zustand';
import { getResourceDef } from './editorCollectibleStore';
import { useTransformStore } from './transformStore';

// Runtime amounts for the collectible economy. Collecting a primitive calls add(resourceId, value). When a
// resource reaches its threshold: if `auto`, its ability fires immediately and the amount resets; else the
// resource is ARMED (amount capped at threshold) until spend() fires it. Session/runtime only — the tunable
// config lives in editorCollectibleStore. Ported from the POLI kit fork; Phase 5c un-stub: `fire()` now drives
// the real ability via transformStore.triggerAbility (the player ability/transform engine ported in 5b).

interface ResourceState {
  amounts: Record<string, number>; // resourceId → current amount
  armed: Record<string, boolean>;  // resourceId → ready to spend (non-auto, reached threshold)
  pulse: number;                   // bumps on any change so polled HUDs refresh cheaply
  add: (resourceId: string, n: number) => void;
  spend: (resourceId: string) => boolean; // fire an armed resource (returns true if it fired)
  setAll: (amounts: Record<string, number>) => void; // save/load
  resetAll: () => void;
}

function fire(resourceId: string): void {
  const def = getResourceDef(resourceId);
  if (!def?.abilityType) return;
  useTransformStore.getState().triggerAbility({
    color: def.color || '#38bdf8',
    type: def.abilityType,
    radius: def.abilityRadius,
    duration: def.abilityDuration,
    strength: def.abilityStrength,
  });
}

export const useResourceStore = create<ResourceState>((set, get) => ({
  amounts: {},
  armed: {},
  pulse: 0,
  add: (resourceId, n) => {
    const def = getResourceDef(resourceId);
    const threshold = def?.threshold ?? Infinity;
    const cur = (get().amounts[resourceId] ?? 0) + n;
    if (cur >= threshold) {
      if (def?.auto) {
        fire(resourceId);
        set((s) => ({ amounts: { ...s.amounts, [resourceId]: cur - threshold }, pulse: s.pulse + 1 }));
      } else {
        // Arm and cap at threshold until spent.
        set((s) => ({ amounts: { ...s.amounts, [resourceId]: threshold }, armed: { ...s.armed, [resourceId]: true }, pulse: s.pulse + 1 }));
      }
    } else {
      set((s) => ({ amounts: { ...s.amounts, [resourceId]: cur }, pulse: s.pulse + 1 }));
    }
  },
  spend: (resourceId) => {
    if (!get().armed[resourceId]) return false;
    fire(resourceId);
    set((s) => ({ amounts: { ...s.amounts, [resourceId]: 0 }, armed: { ...s.armed, [resourceId]: false }, pulse: s.pulse + 1 }));
    return true;
  },
  setAll: (amounts) => set((s) => ({ amounts: { ...amounts }, armed: {}, pulse: s.pulse + 1 })),
  resetAll: () => set((s) => ({ amounts: {}, armed: {}, pulse: s.pulse + 1 })),
}));
