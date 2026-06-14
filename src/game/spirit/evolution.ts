import { getSpiritDefinition } from '../../data/spiritDefinitions';
import { useSpiritRosterStore } from '../../stores/spiritRosterStore';
import { useFriendshipStore } from '../../stores/friendshipStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useCodexStore } from '../../stores/codexStore';
import { useSpiritEvolutionStore } from '../../stores/spiritEvolutionStore';

// Phase 98 — spirit evolution. A definition may declare `evolution` (toSpiritId + optional
// minLevel / minFriendship / itemId). When an owned instance meets the conditions it can
// evolve: swap its spiritId (keeping level/exp/nickname), consume the item, unlock the new
// codex entry, and queue a toast. Authorable via the spirit editor override (no seed edits).

export interface EvolutionReadiness {
  toSpiritId: string;
  ready: boolean;
  reasons: string[]; // unmet conditions (empty when ready)
}

// Does this instance have an evolution, and are its conditions met?
export function evolutionReadiness(instanceId: string): EvolutionReadiness | null {
  const inst = useSpiritRosterStore.getState().getInstance(instanceId);
  if (!inst) return null;
  const def = getSpiritDefinition(inst.spiritId);
  const evo = def?.evolution;
  if (!evo || !getSpiritDefinition(evo.toSpiritId)) return null;

  const reasons: string[] = [];
  if (evo.minLevel && inst.level < evo.minLevel) reasons.push(`Lv ${inst.level}/${evo.minLevel}`);
  if (evo.minFriendship && useFriendshipStore.getState().getLevel(inst.spiritId) < evo.minFriendship) {
    reasons.push(`Friendship/${evo.minFriendship}`);
  }
  if (evo.itemId && useInventoryStore.getState().getItemQuantity(evo.itemId) <= 0) reasons.push(`Need ${evo.itemId}`);
  return { toSpiritId: evo.toSpiritId, ready: reasons.length === 0, reasons };
}

// Evolve the instance if ready. Returns true if it evolved.
export function tryEvolve(instanceId: string): boolean {
  const r = evolutionReadiness(instanceId);
  if (!r || !r.ready) return false;
  const roster = useSpiritRosterStore.getState();
  const inst = roster.getInstance(instanceId);
  if (!inst) return false;
  const fromSpiritId = inst.spiritId;
  const def = getSpiritDefinition(fromSpiritId);
  const evo = def?.evolution;
  if (!evo) return false;

  if (evo.itemId) useInventoryStore.getState().removeItem(evo.itemId, 1);
  roster.evolveInstance(instanceId, r.toSpiritId);
  // Phase 99 — carry friendship across the id change (friendship is keyed by spiritId).
  const carriedFriendship = useFriendshipStore.getState().getLevel(fromSpiritId);
  if (carriedFriendship > 0) useFriendshipStore.getState().addFriendship(r.toSpiritId, carriedFriendship);
  useFriendshipStore.getState().markRecruited(r.toSpiritId);
  useCodexStore.getState().unlockSpirit(r.toSpiritId);
  useSpiritEvolutionStore.getState().push({ instanceId, fromSpiritId, toSpiritId: r.toSpiritId });
  return true;
}

// Called from the roster after a level-up; auto-evolves when conditions are met.
export function checkAndEvolve(instanceId: string): void {
  tryEvolve(instanceId);
}
