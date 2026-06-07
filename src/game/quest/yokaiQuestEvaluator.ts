import type { YokaiQuestCondition } from '../../types/yokaiQuest';
import type { YokaiObjectiveProgress } from '../../types/yokaiQuest';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';
import { useFriendshipStore } from '../../stores/friendshipStore';
import { useDispatchStore } from '../../stores/dispatchStore';
import { useBossStrategyStore } from '../../stores/bossStrategyStore';
import { useYokaiTeamStore } from '../../stores/yokaiTeamStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useCodexStore } from '../../stores/codexStore';
import { useFlagStore } from '../../stores/flagStore';
import { useQuestStore } from '../../stores/questStore';
import { useEncounterStore } from '../../stores/encounterStore';
import { useWorldStore } from '../../stores/worldStore';
import { useActivityStore } from '../../stores/activityStore';
import { getActivityDefinition } from '../../data/activities';

// Phase 39 — evaluate a yokai-driven quest objective against live store state.
// Conditions are derived (not counted), so they restore correctly after load.

const done = (current: number, target: number): YokaiObjectiveProgress => ({
  current: Math.min(current, target),
  target,
  done: current >= target,
});

function rolesOfInstance(instanceId: string): string[] {
  const inst = useYokaiRosterStore.getState().getInstance(instanceId);
  return inst ? getYokaiDefinition(inst.yokaiId)?.roles ?? [] : [];
}

function yokaiMatchesTag(yokaiId: string, tag: string): boolean {
  const def = getYokaiDefinition(yokaiId);
  if (!def) return false;
  return def.defaultBiomeTags.includes(tag) || def.tags.includes(tag);
}

export function evaluateYokaiObjective(cond: YokaiQuestCondition): YokaiObjectiveProgress {
  const target = Math.max(1, cond.count ?? 1);

  switch (cond.type) {
    case 'discoverYokai': {
      const codex = useCodexStore.getState();
      const friendship = useFriendshipStore.getState();
      const seenLike = new Set(['undiscovered', 'seen']);
      const ids = new Set<string>([
        ...codex.unlockedYokaiIds,
        ...Object.keys(friendship.discovery).filter((id) => !seenLike.has(friendship.getStatus(id))),
      ]);
      const matches = [...ids].filter((id) => !cond.tag || yokaiMatchesTag(id, cond.tag));
      return done(matches.length, target);
    }

    case 'recruitYokai': {
      const insts = useYokaiRosterStore.getState().instances;
      const count = cond.yokaiId ? insts.filter((i) => i.yokaiId === cond.yokaiId).length : insts.length;
      return done(count, target);
    }

    case 'reachFriendshipLevel': {
      if (!cond.yokaiId) return done(0, 1);
      const level = useFriendshipStore.getState().getLevel(cond.yokaiId);
      const need = cond.level ?? 1;
      return done(level, need);
    }

    case 'levelUpYokai': {
      const insts = useYokaiRosterStore.getState().instances;
      const pool = cond.yokaiId ? insts.filter((i) => i.yokaiId === cond.yokaiId) : insts;
      const best = pool.reduce((m, i) => Math.max(m, i.level), 0);
      const need = cond.level ?? 2;
      return done(best, need);
    }

    case 'assignYokaiToDispatch': {
      const missions = useDispatchStore.getState().missions;
      const hit = missions.some((m) =>
        m.instanceIds.some((id) => !cond.role || rolesOfInstance(id).includes(cond.role)),
      );
      return done(hit ? 1 : 0, 1);
    }

    case 'completeDispatchTask': {
      const claimed = useDispatchStore.getState().claimedTaskIds;
      if (cond.taskId) return done(claimed.includes(cond.taskId) ? 1 : 0, 1);
      return done(claimed.length, target);
    }

    case 'useYokaiRole': {
      const party = useYokaiTeamStore.getState().team.activeParty;
      const hit = party.some((id) => id && (!cond.role || rolesOfInstance(id).includes(cond.role)));
      return done(hit ? 1 : 0, 1);
    }

    case 'defeatBossWithYokaiRole': {
      if (!cond.enemyId || !cond.role) return done(0, 1);
      const set = useFlagStore.getState().hasFlag(`boss_${cond.enemyId}_defeated_with_${cond.role}`);
      return done(set ? 1 : 0, 1);
    }

    case 'unlockBossWeakness': {
      if (!cond.bossId) return done(0, target);
      const prep = useBossStrategyStore.getState().getPreparation(cond.bossId);
      const ids = prep?.discoveredWeaknessIds ?? [];
      if (cond.weaknessId) return done(ids.includes(cond.weaknessId) ? 1 : 0, 1);
      return done(ids.length, target);
    }

    case 'bringCompanionYokai': {
      const companion = useYokaiTeamStore.getState().team.companion;
      if (!companion) return done(0, 1);
      const ok = !cond.role || rolesOfInstance(companion).includes(cond.role);
      return done(ok ? 1 : 0, 1);
    }

    case 'collectFoodForYokai': {
      if (!cond.itemId) return done(0, target);
      const qty = useInventoryStore.getState().getItemQuantity(cond.itemId);
      return done(qty, target);
    }

    case 'completeFriendshipQuest': {
      const quests = useQuestStore.getState().quests;
      const count = Object.values(quests).filter((q) => q.category === 'friendship' && q.status === 'Completed').length;
      return done(count, target);
    }

    // ── Phase 98: cross-system conditions ──
    case 'defeatYokai': {
      const defeated = useEncounterStore.getState().defeatedEnemyIds;
      if (cond.enemyId || cond.yokaiId) {
        const id = cond.enemyId ?? cond.yokaiId!;
        return done(defeated.includes(id) ? 1 : 0, 1);
      }
      return done(defeated.length, target);
    }

    case 'visitArea': {
      const discovered = useWorldStore.getState().discoveredAreaIds;
      if (cond.tag) return done(discovered.includes(cond.tag) ? 1 : 0, 1);
      return done(discovered.length, target);
    }

    case 'completeActivity': {
      const ids = useActivityStore.getState().completedActivityIds;
      const count = cond.tag
        ? ids.filter((id) => getActivityDefinition(id)?.activityType === cond.tag).length
        : ids.length;
      return done(count, target);
    }

    case 'talkToNpc': {
      const id = cond.npcId ?? cond.yokaiId;
      if (!id) return done(0, 1);
      return done(useFlagStore.getState().hasFlag(`npc_talked_${id}`) ? 1 : 0, 1);
    }

    default:
      return done(0, 1);
  }
}

export function describeYokaiCondition(cond: YokaiQuestCondition): string {
  const n = cond.count ?? 1;
  switch (cond.type) {
    case 'discoverYokai': return `Discover ${n}${cond.tag ? ` ${cond.tag}` : ''} yokai`;
    case 'recruitYokai': return `Recruit ${n} yokai`;
    case 'reachFriendshipLevel': return `Reach friendship Lv ${cond.level ?? 1}${cond.yokaiId ? ` with ${cond.yokaiId}` : ''}`;
    case 'levelUpYokai': return `Raise a yokai to Lv ${cond.level ?? 2}`;
    case 'assignYokaiToDispatch': return `Dispatch a ${cond.role ?? ''} yokai`.trim();
    case 'completeDispatchTask': return cond.taskId ? `Complete dispatch: ${cond.taskId}` : `Complete ${n} dispatch task(s)`;
    case 'useYokaiRole': return `Field a ${cond.role ?? ''} yokai`.trim();
    case 'defeatBossWithYokaiRole': return `Defeat the boss with a ${cond.role ?? ''} yokai`.trim();
    case 'unlockBossWeakness': return `Uncover ${n} boss weakness(es)`;
    case 'bringCompanionYokai': return `Bring a ${cond.role ?? ''} companion`.trim();
    case 'collectFoodForYokai': return `Collect ${n}× ${cond.itemId ?? 'food'}`;
    case 'completeFriendshipQuest': return `Complete ${n} friendship quest(s)`;
    case 'defeatYokai': return cond.enemyId || cond.yokaiId ? `Defeat ${cond.enemyId ?? cond.yokaiId}` : `Defeat ${n} yokai in battle`;
    case 'visitArea': return cond.tag ? `Reach a new area: ${cond.tag}` : `Discover ${n} area(s)`;
    case 'completeActivity': return `Win ${n} ${cond.tag ?? 'mini-game'}(s)`;
    case 'talkToNpc': return `Talk to ${cond.npcId ?? cond.yokaiId ?? 'an NPC'}`;
    default: return 'Yokai objective';
  }
}
