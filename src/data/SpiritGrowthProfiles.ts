import type { SpiritGrowthProfile } from '../types/spiritProgression';

// Phase 31 — seed growth curves.
export const SPIRIT_GROWTH_PROFILES: SpiritGrowthProfile[] = [
  {
    id: 'growth_balanced',
    name: 'Balanced',
    maxLevel: 50,
    expCurve: 'quadratic',
    baseExpToLevel: 100,
    statGrowthPerLevel: { hp: 12, attack: 4, defense: 4, spirit: 3, speed: 2, luck: 1 },
  },
  {
    id: 'growth_fast',
    name: 'Fast Striker',
    maxLevel: 50,
    expCurve: 'linear',
    baseExpToLevel: 80,
    statGrowthPerLevel: { hp: 9, attack: 6, defense: 2, spirit: 3, speed: 4, luck: 1, bossPower: 2 },
  },
  {
    id: 'growth_tanky',
    name: 'Stalwart',
    maxLevel: 50,
    expCurve: 'quadratic',
    baseExpToLevel: 120,
    statGrowthPerLevel: { hp: 20, attack: 3, defense: 7, spirit: 2, speed: 1, luck: 1 },
  },
  {
    id: 'growth_support',
    name: 'Supportive',
    maxLevel: 50,
    expCurve: 'quadratic',
    baseExpToLevel: 110,
    statGrowthPerLevel: { hp: 11, attack: 2, defense: 3, spirit: 5, speed: 2, luck: 2, supportPower: 3, friendshipPower: 2 },
  },
  {
    id: 'growth_explorer',
    name: 'Explorer',
    maxLevel: 50,
    expCurve: 'linear',
    baseExpToLevel: 90,
    statGrowthPerLevel: { hp: 10, attack: 3, defense: 2, spirit: 3, speed: 5, luck: 4, explorationPower: 4 },
  },
  {
    id: 'growth_bossKiller',
    name: 'Boss Slayer',
    maxLevel: 50,
    expCurve: 'quadratic',
    baseExpToLevel: 130,
    statGrowthPerLevel: { hp: 14, attack: 7, defense: 4, spirit: 3, speed: 2, luck: 1, bossPower: 5 },
  },
];

export function getSpiritGrowthProfile(id: string): SpiritGrowthProfile | undefined {
  return SPIRIT_GROWTH_PROFILES.find((g) => g.id === id);
}

// Cumulative exp required to reach a given level (level 1 = 0).
export function expToReachLevel(profile: SpiritGrowthProfile, level: number): number {
  const target = Math.max(1, Math.min(level, profile.maxLevel));
  let total = 0;
  for (let l = 1; l < target; l++) {
    if (profile.expCurve === 'linear') total += profile.baseExpToLevel * l;
    else if (profile.expCurve === 'quadratic') total += profile.baseExpToLevel * l * l;
    else total += Math.round(profile.baseExpToLevel * Math.pow(1.35, l - 1));
  }
  return total;
}

// Phase 36 — the highest level reachable with a given cumulative exp (capped at maxLevel).
export function levelForExp(profile: SpiritGrowthProfile, totalExp: number): number {
  let level = 1;
  while (level < profile.maxLevel && expToReachLevel(profile, level + 1) <= totalExp) {
    level++;
  }
  return level;
}
