import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';
import { useFriendshipStore } from '../../stores/friendshipStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useCodexStore } from '../../stores/codexStore';
import { useYokaiEvolutionStore } from '../../stores/yokaiEvolutionStore';

// Phase 98 — yokai evolution. A definition may declare `evolution` (toYokaiId + optional
// minLevel / minFriendship / itemId). When an owned instance meets the conditions it can
// evolve: swap its yokaiId (keeping level/exp/nickname), consume the item, unlock the new
// codex entry, and queue a toast. Authorable via the yokai editor override (no seed edits).

export interface EvolutionReadiness {
  toYokaiId: string;
  ready: boolean;
  reasons: string[]; // unmet conditions (empty when ready)
}

// Does this instance have an evolution, and are its conditions met?
export function evolutionReadiness(instanceId: string): EvolutionReadiness | null {
  const inst = useYokaiRosterStore.getState().getInstance(instanceId);
  if (!inst) return null;
  const def = getYokaiDefinition(inst.yokaiId);
  const evo = def?.evolution;
  if (!evo || !getYokaiDefinition(evo.toYokaiId)) return null;

  const reasons: string[] = [];
  if (evo.minLevel && inst.level < evo.minLevel) reasons.push(`Lv ${inst.level}/${evo.minLevel}`);
  if (evo.minFriendship && useFriendshipStore.getState().getLevel(inst.yokaiId) < evo.minFriendship) {
    reasons.push(`Friendship/${evo.minFriendship}`);
  }
  if (evo.itemId && useInventoryStore.getState().getItemQuantity(evo.itemId) <= 0) reasons.push(`Need ${evo.itemId}`);
  return { toYokaiId: evo.toYokaiId, ready: reasons.length === 0, reasons };
}

// Evolve the instance if ready. Returns true if it evolved.
export function tryEvolve(instanceId: string): boolean {
  const r = evolutionReadiness(instanceId);
  if (!r || !r.ready) return false;
  const roster = useYokaiRosterStore.getState();
  const inst = roster.getInstance(instanceId);
  if (!inst) return false;
  const fromYokaiId = inst.yokaiId;
  const def = getYokaiDefinition(fromYokaiId);
  const evo = def?.evolution;
  if (!evo) return false;

  if (evo.itemId) useInventoryStore.getState().removeItem(evo.itemId, 1);
  roster.evolveInstance(instanceId, r.toYokaiId);
  // Phase 99 — carry friendship across the id change (friendship is keyed by yokaiId).
  const carriedFriendship = useFriendshipStore.getState().getLevel(fromYokaiId);
  if (carriedFriendship > 0) useFriendshipStore.getState().addFriendship(r.toYokaiId, carriedFriendship);
  useFriendshipStore.getState().markRecruited(r.toYokaiId);
  useCodexStore.getState().unlockYokai(r.toYokaiId);
  useYokaiEvolutionStore.getState().push({ instanceId, fromYokaiId, toYokaiId: r.toYokaiId });
  return true;
}

// Called from the roster after a level-up; auto-evolves when conditions are met.
export function checkAndEvolve(instanceId: string): void {
  tryEvolve(instanceId);
}
