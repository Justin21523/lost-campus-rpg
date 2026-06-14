import type { SpiritQuestCondition } from '../../types/spiritQuest';
import type { SpiritObjectiveProgress } from '../../types/spiritQuest';
import { getSpiritDefinition } from '../../data/spiritDefinitions';
import { useSpiritRosterStore } from '../../stores/spiritRosterStore';
import { useFriendshipStore } from '../../stores/friendshipStore';
import { useDispatchStore } from '../../stores/dispatchStore';
import { useBossStrategyStore } from '../../stores/bossStrategyStore';
import { useSpiritTeamStore } from '../../stores/spiritTeamStore';
import { useInventoryStore } from '../../stores/inventoryStore';
import { useCodexStore } from '../../stores/codexStore';
import { useFlagStore } from '../../stores/flagStore';
import { useQuestStore } from '../../stores/questStore';
import { useEncounterStore } from '../../stores/encounterStore';
import { useWorldStore } from '../../stores/worldStore';
import { useActivityStore } from '../../stores/activityStore';
import { useDoorStore } from '../../stores/doorStore';
import { useProgressionStore } from '../../stores/progressionStore';
import { useWalletStore } from '../../stores/walletStore';
import { getActivityDefinition } from '../../data/activities';

// Phase 39 — evaluate a spirit-driven quest objective against live store state.
// Conditions are derived (not counted), so they restore correctly after load.

const done = (current: number, target: number): SpiritObjectiveProgress => ({
  current: Math.min(current, target),
  target,
  done: current >= target,
});

function rolesOfInstance(instanceId: string): string[] {
  const inst = useSpiritRosterStore.getState().getInstance(instanceId);
  return inst ? getSpiritDefinition(inst.spiritId)?.roles ?? [] : [];
}

function spiritMatchesTag(spiritId: string, tag: string): boolean {
  const def = getSpiritDefinition(spiritId);
  if (!def) return false;
  return def.defaultBiomeTags.includes(tag) || def.tags.includes(tag);
}

export function evaluateSpiritObjective(cond: SpiritQuestCondition): SpiritObjectiveProgress {
  const target = Math.max(1, cond.count ?? 1);

  switch (cond.type) {
    case 'discoverSpirit': {
      const codex = useCodexStore.getState();
      const friendship = useFriendshipStore.getState();
      const seenLike = new Set(['undiscovered', 'seen']);
      const ids = new Set<string>([
        ...codex.unlockedSpiritIds,
        ...Object.keys(friendship.discovery).filter((id) => !seenLike.has(friendship.getStatus(id))),
      ]);
      const matches = [...ids].filter((id) => !cond.tag || spiritMatchesTag(id, cond.tag));
      return done(matches.length, target);
    }

    case 'recruitSpirit': {
      const insts = useSpiritRosterStore.getState().instances;
      const count = cond.spiritId ? insts.filter((i) => i.spiritId === cond.spiritId).length : insts.length;
      return done(count, target);
    }

    case 'reachFriendshipLevel': {
      if (!cond.spiritId) return done(0, 1);
      const level = useFriendshipStore.getState().getLevel(cond.spiritId);
      const need = cond.level ?? 1;
      return done(level, need);
    }

    case 'levelUpSpirit': {
      const insts = useSpiritRosterStore.getState().instances;
      const pool = cond.spiritId ? insts.filter((i) => i.spiritId === cond.spiritId) : insts;
      const best = pool.reduce((m, i) => Math.max(m, i.level), 0);
      const need = cond.level ?? 2;
      return done(best, need);
    }

    case 'assignSpiritToDispatch': {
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

    case 'useSpiritRole': {
      const party = useSpiritTeamStore.getState().team.activeParty;
      const hit = party.some((id) => id && (!cond.role || rolesOfInstance(id).includes(cond.role)));
      return done(hit ? 1 : 0, 1);
    }

    case 'defeatBossWithSpiritRole': {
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

    case 'bringCompanionSpirit': {
      const companion = useSpiritTeamStore.getState().team.companion;
      if (!companion) return done(0, 1);
      const ok = !cond.role || rolesOfInstance(companion).includes(cond.role);
      return done(ok ? 1 : 0, 1);
    }

    case 'collectFoodForSpirit': {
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
    case 'defeatSpirit': {
      const defeated = useEncounterStore.getState().defeatedEnemyIds;
      if (cond.enemyId || cond.spiritId) {
        const id = cond.enemyId ?? cond.spiritId!;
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
      const id = cond.npcId ?? cond.spiritId;
      if (!id) return done(0, 1);
      return done(useFlagStore.getState().hasFlag(`npc_talked_${id}`) ? 1 : 0, 1);
    }

    // ── Phase 101: editor-authored objective conditions ──
    case 'collectItem': {
      if (!cond.itemId) return done(0, target);
      return done(useInventoryStore.getState().getItemQuantity(cond.itemId), target);
    }

    case 'inspectObject': {
      const id = cond.objectId ?? cond.tag;
      if (!id) return done(0, 1);
      return done(useFlagStore.getState().hasFlag(`inspected_${id}`) ? 1 : 0, 1);
    }

    case 'defeatBoss': {
      const id = cond.bossId ?? cond.enemyId;
      if (!id) return done(0, 1);
      const defeated = useEncounterStore.getState().defeatedEnemyIds.includes(id);
      return done(defeated || useFlagStore.getState().hasFlag(`boss_defeated_${id}`) ? 1 : 0, 1);
    }

    case 'unlockDoor': {
      if (!cond.doorId) return done(0, 1);
      return done(useDoorStore.getState().isUnlocked(cond.doorId) ? 1 : 0, 1);
    }

    case 'triggerEvent': {
      if (!cond.eventId) return done(0, 1);
      return done(useFlagStore.getState().hasFlag(`event_${cond.eventId}`) ? 1 : 0, 1);
    }

    case 'reachLocation': {
      const id = cond.areaId ?? cond.tag;
      if (!id) return done(0, 1);
      // A marker proximity sensor sets reached_<id>; area discovery also counts.
      const reached = useFlagStore.getState().hasFlag(`reached_${id}`) || useWorldStore.getState().discoveredAreaIds.includes(id);
      return done(reached ? 1 : 0, 1);
    }

    case 'useTravelGate': {
      if (!cond.gateId) return done(0, 1);
      return done(useFlagStore.getState().hasFlag(`gate_used_${cond.gateId}`) ? 1 : 0, 1);
    }

    // ── Phase 6a (POLI port): generic player-level objective ──
    case 'reachPlayerLevel': {
      const need = cond.level ?? cond.count ?? 1;
      return done(useProgressionStore.getState().level, need);
    }

    case 'earnCoins': {
      const need = cond.count ?? 1;
      return done(useWalletStore.getState().coins, need);
    }

    default:
      return done(0, 1);
  }
}

export function describeSpiritCondition(cond: SpiritQuestCondition): string {
  const n = cond.count ?? 1;
  switch (cond.type) {
    case 'discoverSpirit': return `Discover ${n}${cond.tag ? ` ${cond.tag}` : ''} spirit`;
    case 'recruitSpirit': return `Recruit ${n} spirit`;
    case 'reachFriendshipLevel': return `Reach friendship Lv ${cond.level ?? 1}${cond.spiritId ? ` with ${cond.spiritId}` : ''}`;
    case 'levelUpSpirit': return `Raise a spirit to Lv ${cond.level ?? 2}`;
    case 'assignSpiritToDispatch': return `Dispatch a ${cond.role ?? ''} spirit`.trim();
    case 'completeDispatchTask': return cond.taskId ? `Complete dispatch: ${cond.taskId}` : `Complete ${n} dispatch task(s)`;
    case 'useSpiritRole': return `Field a ${cond.role ?? ''} spirit`.trim();
    case 'defeatBossWithSpiritRole': return `Defeat the boss with a ${cond.role ?? ''} spirit`.trim();
    case 'unlockBossWeakness': return `Uncover ${n} boss weakness(es)`;
    case 'bringCompanionSpirit': return `Bring a ${cond.role ?? ''} companion`.trim();
    case 'collectFoodForSpirit': return `Collect ${n}× ${cond.itemId ?? 'food'}`;
    case 'completeFriendshipQuest': return `Complete ${n} friendship quest(s)`;
    case 'defeatSpirit': return cond.enemyId || cond.spiritId ? `Defeat ${cond.enemyId ?? cond.spiritId}` : `Defeat ${n} spirit in battle`;
    case 'visitArea': return cond.tag ? `Reach a new area: ${cond.tag}` : `Discover ${n} area(s)`;
    case 'completeActivity': return `Win ${n} ${cond.tag ?? 'mini-game'}(s)`;
    case 'talkToNpc': return `Talk to ${cond.npcId ?? cond.spiritId ?? 'an NPC'}`;
    case 'collectItem': return `Collect ${n}× ${cond.itemId ?? 'item'}`;
    case 'inspectObject': return `Inspect ${cond.objectId ?? cond.tag ?? 'the object'}`;
    case 'defeatBoss': return `Defeat boss ${cond.bossId ?? cond.enemyId ?? ''}`.trim();
    case 'unlockDoor': return `Unlock ${cond.doorId ?? 'the door'}`;
    case 'triggerEvent': return `Trigger event ${cond.eventId ?? ''}`.trim();
    case 'reachLocation': return `Reach ${cond.areaId ?? cond.tag ?? 'the location'}`;
    case 'useTravelGate': return `Use the gate ${cond.gateId ?? ''}`.trim();
    case 'reachPlayerLevel': return `Reach player level ${cond.level ?? cond.count ?? 1}`;
    case 'earnCoins': return `Earn ${cond.count ?? 1} coins`;
    default: return 'Spirit objective';
  }
}
