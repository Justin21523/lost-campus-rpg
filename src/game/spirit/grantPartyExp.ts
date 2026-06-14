import { useSpiritTeamStore } from '../../stores/spiritTeamStore';
import { useSpiritRosterStore } from '../../stores/spiritRosterStore';
import { computeExpReward } from '../../data/spiritExpRewards';
import type { SpiritExpSource, SpiritLevelUpResult } from '../../types/spiritProgression';

// Phase 36 — grant exp to every spirit currently in the active party.
// Lives outside the stores so it can read both team + roster without an import cycle.
//
// Phase 59: when `enemyLevel` is given, each member's exp scales by the enemy's
// level relative to that member's own level (clamped 0.5×–2.5×) — beating a
// tougher foe pays more, and low-level members catch up faster. Returns the
// level-up results so callers (battle victory) can surface who grew.
export function grantExpToActiveParty(source: SpiritExpSource, enemyLevel?: number): SpiritLevelUpResult[] {
  const { team } = useSpiritTeamStore.getState();
  const roster = useSpiritRosterStore.getState();
  const results: SpiritLevelUpResult[] = [];
  team.activeParty.forEach((id) => {
    if (!id) return;
    const inst = roster.getInstance(id);
    if (!inst) return;
    const multiplier = enemyLevel
      ? Math.max(0.5, Math.min(2.5, enemyLevel / Math.max(1, inst.level)))
      : 1;
    const result = roster.grantExp(id, computeExpReward(source, { level: inst.level, multiplier }), source);
    if (result) results.push(result);
  });
  return results;
}

// Grant exp to a single owned spirit found by its definition id (used by friendship feed).
export function grantExpToSpiritByDefId(spiritId: string, source: SpiritExpSource): void {
  const roster = useSpiritRosterStore.getState();
  const inst = roster.instances.find((i) => i.spiritId === spiritId);
  if (!inst) return;
  roster.grantExp(inst.instanceId, computeExpReward(source, { level: inst.level }), source);
}
