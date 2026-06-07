// Phase 70 — battle effects for usable items. Maps an inventory item id to what
// it does when used in battle (always on an ally / self). Kept separate from the
// item definitions in items.ts so the combat engine stays data-driven.

export type BattleItemKind = 'heal' | 'guard' | 'gauge';

export interface BattleItemEffect {
  kind: BattleItemKind;
  magnitude: number; // HP for heal, SP for gauge, defenseUp fraction for guard
  label: string;
}

export const BATTLE_ITEMS: Record<string, BattleItemEffect> = {
  // The three Phase 70 items.
  item_small_heal_snack: { kind: 'heal', magnitude: 40, label: '+40 HP' },
  item_guard_charm: { kind: 'guard', magnitude: 0.5, label: 'DEF▲ 2t' },
  item_gauge_candy: { kind: 'gauge', magnitude: 50, label: '+50 SP' },
  // Existing snacks double as battle heals (parity with the legacy battle).
  item_chocolate_bar: { kind: 'heal', magnitude: 30, label: '+30 HP' },
  item_herbal_tea: { kind: 'heal', magnitude: 55, label: '+55 HP' },
  item_bean_bun: { kind: 'heal', magnitude: 25, label: '+25 HP' },
  item_rice_cracker_pack: { kind: 'heal', magnitude: 20, label: '+20 HP' },
};

export function getBattleItem(id: string): BattleItemEffect | undefined {
  return BATTLE_ITEMS[id];
}

export function isBattleItem(id: string): boolean {
  return id in BATTLE_ITEMS;
}
