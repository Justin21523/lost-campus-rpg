import type { YokaiTribe } from '../types/yokai';

export const TRIBE_AFFINITY: Record<YokaiTribe, { strongVs: YokaiTribe[]; weakVs: YokaiTribe[] }> = {
  Brave:      { strongVs: ['Shady'],       weakVs: ['Mysterious'] },
  Tough:      { strongVs: ['Brave'],       weakVs: ['Eerie'] },
  Mysterious: { strongVs: ['Brave'],       weakVs: ['Heartful'] },
  Charming:   { strongVs: ['Heartful'],    weakVs: ['Tough'] },
  Heartful:   { strongVs: ['Mysterious'],  weakVs: ['Charming'] },
  Shady:      { strongVs: ['Charming'],    weakVs: ['Brave'] },
  Eerie:      { strongVs: ['Tough'],       weakVs: ['Slippery'] },
  Slippery:   { strongVs: ['Eerie'],       weakVs: ['Shady'] },
  Enma:       { strongVs: [],              weakVs: [] },
  Unknown:    { strongVs: [],              weakVs: [] },
};

export function getTribeMultiplier(attackerTribe: YokaiTribe | undefined, defenderTribe: YokaiTribe | undefined): { multiplier: number; label: string | null } {
  if (!attackerTribe || !defenderTribe || attackerTribe === 'Unknown' || defenderTribe === 'Unknown') {
    return { multiplier: 1, label: null };
  }
  const affinity = TRIBE_AFFINITY[attackerTribe];
  if (affinity.strongVs.includes(defenderTribe)) return { multiplier: 1.5, label: 'Super effective!' };
  if (affinity.weakVs.includes(defenderTribe))   return { multiplier: 0.7, label: 'Not very effective...' };
  return { multiplier: 1, label: null };
}
