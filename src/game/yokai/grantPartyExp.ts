import { useYokaiTeamStore } from '../../stores/yokaiTeamStore';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';
import { computeExpReward } from '../../data/yokaiExpRewards';
import type { YokaiExpSource } from '../../types/yokaiProgression';

// Phase 36 — grant exp to every yokai currently in the active party.
// Lives outside the stores so it can read both team + roster without an import cycle.
export function grantExpToActiveParty(source: YokaiExpSource, multiplier = 1): void {
  const { team } = useYokaiTeamStore.getState();
  const roster = useYokaiRosterStore.getState();
  team.activeParty.forEach((id) => {
    if (!id) return;
    const inst = roster.getInstance(id);
    if (!inst) return;
    roster.grantExp(id, computeExpReward(source, { level: inst.level, multiplier }), source);
  });
}

// Grant exp to a single owned yokai found by its definition id (used by friendship feed).
export function grantExpToYokaiByDefId(yokaiId: string, source: YokaiExpSource): void {
  const roster = useYokaiRosterStore.getState();
  const inst = roster.instances.find((i) => i.yokaiId === yokaiId);
  if (!inst) return;
  roster.grantExp(inst.instanceId, computeExpReward(source, { level: inst.level }), source);
}
