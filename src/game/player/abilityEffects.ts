import { playerMotion } from './playerMotion';
import { useBoostStore } from '../../stores/boostStore';
import type { AbilityType } from '../../types/ability';

// Child-friendly (non-combat) gameplay effect for each built-in Q ability. FX are handled by AbilityFx; this
// applies the mechanical effect (params editable per character). Ported from the POLI kit fork.
export interface ActiveAbility {
  type: AbilityType;
  radius: number;
  duration: number;
  strength: number;
}

let boostToken = 0;

export function applyAbility(a: ActiveAbility): void {
  switch (a.type) {
    case 'speed_boost': {
      const mult = a.strength > 1 ? a.strength : 1.8;
      playerMotion.speedMult = mult;
      const token = ++boostToken;
      window.setTimeout(() => { if (boostToken === token) playerMotion.speedMult = 1; }, Math.max(500, a.duration * 1000));
      break;
    }
    case 'heal_aura':
      useBoostStore.getState().addMeter(a.strength > 0 ? a.strength : 25);
      break;
    case 'water_spray':
    case 'wind_gust':
      useBoostStore.getState().attractPickups(a.radius);
      break;
    case 'scan_pulse':
      useBoostStore.getState().pulseScan(a.duration);
      break;
  }
}
