import type { BattleParticipant } from '../../types/battle';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useFriendshipStore } from '../../stores/friendshipStore';

// Phase 99 — in-battle befriend (recruit a weakened enemy by offering a snack). Success
// chance rises as the target's HP drops, with your prior friendship and the snack adding
// a bonus. Reuses the inventory + friendship stores; the actual recruit happens in
// battleStore on success.

// Snacks that can be offered (battleUsable consumables).
export const FOOD_ITEM_IDS = [
  'item_bean_bun',
  'item_rice_cracker_pack',
  'item_chocolate_bar',
  'item_small_heal_snack',
  'item_herbal_tea',
];

// The first snack the player actually has, or null.
export function availableFoodId(): string | null {
  const inv = useInventoryStore.getState();
  return FOOD_ITEM_IDS.find((id) => inv.getItemQuantity(id) > 0) ?? null;
}

export function hasFood(): boolean {
  return availableFoodId() !== null;
}

// 0..1 chance to befriend `target` when a snack is offered.
export function befriendChance(target: BattleParticipant): number {
  const hpRatio = target.maxHp > 0 ? Math.max(0, Math.min(1, target.currentHp / target.maxHp)) : 1;
  const friendship = useFriendshipStore.getState().getLevel(target.yokaiDefinitionId);
  const chance =
    0.15 +
    (1 - hpRatio) * 0.5 +              // weaker → easier
    Math.min(0.25, (friendship / 100) * 0.25) + // prior bond
    0.15;                              // the snack itself
  return Math.max(0.05, Math.min(0.95, chance));
}
