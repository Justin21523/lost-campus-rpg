import type { YokaiRole } from '../types/yokai';
import type {
  BossClueExploration,
  BossProfile,
  RoleWeakeningEffect,
} from '../types/boss';

// Phase 38 — boss strategy profiles. The example boss is the Old Library Shadow,
// which fights using the existing Old Library Warden encounter (its shadow form).
export const BOSS_PROFILES: BossProfile[] = [
  {
    id: 'boss_old_library_shadow',
    name: 'Old Library Shadow',
    linkedEnemyId: 'boss_old_library_warden_placeholder',
    dangerLevel: 4,
    description:
      'A brooding shadow bound to the warden of the old library. It guards the route to the shrine path and resists brute force — clever preparation is the key.',
    prerequisiteQuestId: 'quest_unlock_old_library',
    weaknesses: [
      { id: 'weak_dust_allergy', name: 'Dust Allergy', description: 'Archive dust disrupts its form, lowering its guard.', hintText: 'Something in the library stacks might irritate it.', revealSource: 'exploration', damageBonusPct: 0.1 },
      { id: 'weak_old_seal', name: 'Cracked Seal', description: 'A broken binding seal leaves it exposed to focused strikes.', hintText: 'Scouts might find a flaw in its binding.', revealSource: 'dispatch', damageBonusPct: 0.15 },
      { id: 'weak_fading_light', name: 'Fading Light', description: 'It recoils from bright light during its weakest phase.', hintText: 'A keen scout could spot when it falters.', revealSource: 'scout', damageBonusPct: 0.1 },
    ],
    resistances: [
      { tag: 'physical', reductionPct: 0.2, note: 'Shrugs off raw physical blows.' },
    ],
    phases: [
      { phase: 1, name: 'Looming Guard', hpThresholdPercent: 1.0, note: 'Blocks the route, testing intruders.' },
      { phase: 2, name: 'Rising Gloom', hpThresholdPercent: 0.5, note: 'Lashes out as its form frays.' },
      { phase: 3, name: 'Desperate Shade', hpThresholdPercent: 0.2, note: 'Strikes wildly in its final moments.' },
    ],
    recommendedRoles: ['scout', 'debuffer', 'bossKiller', 'guardian'],
    maxPreparationSources: 5,
  },
];

export function getBossProfile(id: string): BossProfile | undefined {
  return BOSS_PROFILES.find((b) => b.id === id);
}

export function getBossProfileByEnemyId(enemyId: string): BossProfile | undefined {
  return BOSS_PROFILES.find((b) => b.linkedEnemyId === enemyId);
}

// What each yokai role contributes when sent to prepare against a boss.
// `scout` reveals a weakness instead of a numeric modifier (handled in the store).
export const ROLE_WEAKENING: Partial<Record<YokaiRole, RoleWeakeningEffect>> = {
  bossKiller: { kind: 'playerDamageUp', magnitude: 0.15, label: 'Boss-killer marked a vital point (+15% damage)' },
  tank: { kind: 'attackDown', magnitude: 0.1, label: 'Tank drew its aggression (−10% boss attack)' },
  healer: { kind: 'partySurvival', magnitude: 0.1, label: 'Healer prepared remedies (−10% damage taken)' },
  debuffer: { kind: 'defenseDown', magnitude: 0.15, label: 'Debuffer eroded its guard (−15% boss defense)' },
  guardian: { kind: 'blockSpecial', magnitude: 1, label: 'Guardian learned to block its special move' },
};

export const SCOUT_ROLE: YokaiRole = 'scout';

// Exploration clue points that weaken a boss when investigated.
export const BOSS_CLUE_EXPLORATION: Record<string, BossClueExploration> = {
  explore_archive_dust_clue: {
    bossId: 'boss_old_library_shadow',
    kind: 'defenseDown',
    magnitude: 0.15,
    weaknessId: 'weak_dust_allergy',
    label: 'Archive dust clue exposed its form (−15% boss defense)',
  },
};
