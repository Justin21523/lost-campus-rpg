import type { SpiritDispatchProfile } from '../types/spiritTask';

// Phase 31 — seed dispatch/task profiles.
export const SPIRIT_DISPATCH_PROFILES: SpiritDispatchProfile[] = [
  {
    id: 'dispatch_explorer',
    name: 'Explorer',
    preferredTaskTypes: ['explore', 'investigate', 'patrol'],
    successBonusTags: ['exploration', 'map'],
    requiredRoles: ['explorer', 'scout'],
    staminaCostModifier: 0.9,
    rewardBonusTags: ['explorationReward'],
  },
  {
    id: 'dispatch_combat',
    name: 'Combat',
    preferredTaskTypes: ['subjugate', 'guard', 'escort'],
    successBonusTags: ['boss', 'attack'],
    requiredRoles: ['attacker', 'bossKiller', 'tank'],
    staminaCostModifier: 1.1,
    rewardBonusTags: ['combatReward'],
  },
  {
    id: 'dispatch_support',
    name: 'Support',
    preferredTaskTypes: ['guard', 'dailyChore', 'escort'],
    successBonusTags: ['heal', 'buff'],
    requiredRoles: ['support', 'healer', 'buffer'],
    staminaCostModifier: 1.0,
    rewardBonusTags: ['supportReward'],
  },
  {
    id: 'dispatch_courier',
    name: 'Courier',
    preferredTaskTypes: ['delivery', 'gather', 'dailyChore'],
    successBonusTags: ['quest', 'dispatch'],
    requiredRoles: ['questSpecialist', 'collector'],
    staminaCostModifier: 0.8,
    rewardBonusTags: ['questReward'],
  },
  {
    id: 'dispatch_none',
    name: 'Unassignable',
    preferredTaskTypes: [],
    successBonusTags: [],
    requiredRoles: [],
    staminaCostModifier: 1.0,
    rewardBonusTags: [],
    notes: 'Hostile/boss placeholder — not dispatchable.',
  },
];

export function getSpiritDispatchProfile(id: string): SpiritDispatchProfile | undefined {
  return SPIRIT_DISPATCH_PROFILES.find((d) => d.id === id);
}
