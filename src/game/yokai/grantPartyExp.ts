import { useYokaiTeamStore } from '../../stores/yokaiTeamStore';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';
import { computeExpReward } from '../../data/yokaiExpRewards';
import type { YokaiExpSource, YokaiLevelUpResult } from '../../types/yokaiProgression';

// Phase 36 — grant exp to every yokai currently in the active party.
// Lives outside the stores so it can read both team + roster without an import cycle.
//
// Phase 59: when `enemyLevel` is given, each member's exp scales by the enemy's
// level relative to that member's own level (clamped 0.5×–2.5×) — beating a
// tougher foe pays more, and low-level members catch up faster. Returns the
// level-up results so callers (battle victory) can surface who grew.
export function grantExpToActiveParty(source: YokaiExpSource, enemyLevel?: number): YokaiLevelUpResult[] {
  const { team } = useYokaiTeamStore.getState();
  const roster = useYokaiRosterStore.getState();
  const results: YokaiLevelUpResult[] = [];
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

// Grant exp to a single owned yokai found by its definition id (used by friendship feed).
export function grantExpToYokaiByDefId(yokaiId: string, source: YokaiExpSource): void {
  const roster = useYokaiRosterStore.getState();
  const inst = roster.instances.find((i) => i.yokaiId === yokaiId);
  if (!inst) return;
  roster.grantExp(inst.instanceId, computeExpReward(source, { level: inst.level }), source);
}
