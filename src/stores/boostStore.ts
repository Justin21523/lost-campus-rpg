import { create } from 'zustand';
import { getBoostConfig } from './editorBoostStore';
import { playerMotion } from '../game/player/playerMotion';
import { useTransformStore, DEBUG_UNLIMITED_ABILITY } from './transformStore';
import { getMergedPoliCharacter } from './editorPoliCharacterStore';
import { CORE_TEAM } from '../data/characters/coreTeam';
import { playSfx } from '../game/audio/sfxEngine';

// Runtime boost state: the collectible meter + super-boost mode. Pickups (PickupLayer, 5c) call collect(); when
// the meter is full the player presses R to activateSuper() → fast move + flight + afterimage, draining over the
// configured duration. Ported from the POLI kit fork (playSfx dropped).
function activeSuperParams(): { speed: number; dur: number; flies: boolean } {
  const cfg = getBoostConfig();
  const base = CORE_TEAM.find((c) => c.id === useTransformStore.getState().charId);
  const c = base ? getMergedPoliCharacter(base) : undefined;
  return {
    speed: c?.superSpeedMult ?? cfg.superSpeedMult,
    dur: c?.superDurationSec ?? cfg.superDurationSec,
    flies: c?.superFlies ?? cfg.superFlies,
  };
}

interface BoostState {
  meter: number;
  collected: number;
  superActive: boolean;
  superUntil: number;
  superDur: number;
  attractUntil: number;
  attractRadius: number;
  scanUntil: number;
  collect: (value: number) => void;
  addMeter: (n: number) => void;
  activateSuper: () => boolean;
  tick: (dt: number) => void;
  attractPickups: (radius: number) => void;
  pulseScan: (durationSec: number) => void;
  importState: (data: { meter?: number; collected?: number }) => void;
  reset: () => void;
}

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;

export const useBoostStore = create<BoostState>((set, get) => ({
  meter: 0,
  collected: 0,
  superActive: false,
  superUntil: 0,
  superDur: 6,
  attractUntil: 0,
  attractRadius: 0,
  scanUntil: 0,

  collect: (value) => {
    const max = getBoostConfig().meterMax;
    set({ meter: Math.min(max, get().meter + value), collected: get().collected + 1 });
    playSfx('collect');
  },
  addMeter: (n) => { const max = getBoostConfig().meterMax; set({ meter: Math.max(0, Math.min(max, get().meter + n)) }); },

  activateSuper: () => {
    const cfg = getBoostConfig();
    if (get().superActive || (!DEBUG_UNLIMITED_ABILITY && get().meter < cfg.meterMax)) return false;
    const sp = activeSuperParams();
    playerMotion.superMult = sp.speed;
    if (sp.flies) useTransformStore.getState().setFlying(true);
    set({ superActive: true, superUntil: now() + sp.dur, superDur: sp.dur, meter: 0 });
    return true;
  },

  tick: (dt) => {
    const s = get();
    if (s.superActive) {
      const remaining = s.superUntil - now();
      const max = getBoostConfig().meterMax;
      set({ meter: Math.max(0, (remaining / (s.superDur || 1)) * max) });
      if (remaining <= 0) {
        playerMotion.superMult = 1;
        useTransformStore.getState().setFlying(false);
        set({ superActive: false, meter: 0 });
      }
    }
    void dt;
  },

  attractPickups: (radius) => set({ attractUntil: now() + 1.2, attractRadius: radius }),
  pulseScan: (durationSec) => set({ scanUntil: now() + Math.max(2, durationSec) }),

  importState: (data) => set({ meter: typeof data.meter === 'number' ? data.meter : get().meter, collected: typeof data.collected === 'number' ? data.collected : get().collected }),
  reset: () => { playerMotion.superMult = 1; set({ meter: 0, collected: 0, superActive: false, superUntil: 0, attractUntil: 0, scanUntil: 0 }); },
}));

export function isAttracting(): { on: boolean; radius: number } {
  const s = useBoostStore.getState();
  return { on: now() < s.attractUntil, radius: s.attractRadius };
}
export function isScanning(): boolean { return now() < useBoostStore.getState().scanUntil; }
