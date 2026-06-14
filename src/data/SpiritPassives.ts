import type { SpiritPassiveAbility } from '../types/spiritSkill';

// Phase 31 — one seed passive per SpiritPassiveAbilityType.
export const SPIRIT_PASSIVE_ABILITIES: SpiritPassiveAbility[] = [
  { id: 'passive_lucky_drop', name: 'Lucky Paws', description: 'Increases item drop rate from defeated spirit.', abilityType: 'increasedDropRate', magnitude: 0.2, tags: ['loot'] },
  { id: 'passive_rare_eye', name: 'Rare Eye', description: 'Raises the chance of encountering rare spirit.', abilityType: 'betterRareSpiritChance', magnitude: 0.15, tags: ['encounter'] },
  { id: 'passive_fast_courier', name: 'Fleet Feet', description: 'Reduces dispatch task duration.', abilityType: 'shorterDispatchTime', magnitude: 0.25, tags: ['dispatch'] },
  { id: 'passive_boss_breaker', name: 'Boss Breaker', description: 'Increases damage dealt to bosses.', abilityType: 'betterBossDamage', magnitude: 0.3, tags: ['boss'] },
  { id: 'passive_path_opener', name: 'Path Opener', description: 'Can unlock certain hidden paths in the field.', abilityType: 'unlockHiddenPath', magnitude: 1, tags: ['exploration'] },
  { id: 'passive_seeker', name: 'Seeker Sense', description: 'Detects nearby exploration points.', abilityType: 'detectExplorationPoint', magnitude: 1, tags: ['exploration'] },
  { id: 'passive_warm_heart', name: 'Warm Heart', description: 'Improves friendship gained from interactions.', abilityType: 'improveFriendshipGain', magnitude: 0.2, tags: ['friendship'] },
  { id: 'passive_diligent', name: 'Diligent', description: 'Improves daily quest rewards.', abilityType: 'improveDailyQuestReward', magnitude: 0.15, tags: ['daily'] },
];

export function getSpiritPassive(id: string): SpiritPassiveAbility | undefined {
  return SPIRIT_PASSIVE_ABILITIES.find((p) => p.id === id);
}
