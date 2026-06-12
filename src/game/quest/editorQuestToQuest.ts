import type { Quest, QuestObjective } from '../../types/quest';
import type { YokaiQuestCondition, QuestYokaiReward } from '../../types/yokaiQuest';
import type { EditorQuest, EditorObjective } from '../../types/editorQuest';
import { describeYokaiCondition } from './yokaiQuestEvaluator';
import { useEditorQuestStore } from '../../stores/editorQuestStore';
import { useQuestStore } from '../../stores/questStore';

// Phase 101 — convert an Editor-authored quest into the runtime Quest shape so the existing
// tracker / UI / save / NPC-giver / turn-in machinery applies unchanged. Editor quests use
// `source: 'editor'` (treated like 'generated' for giver/turn-in, kept by the save system).

// Map an editor objective to a (derived, auto-tracked) YokaiQuestCondition.
export function objectiveToCondition(o: EditorObjective): YokaiQuestCondition {
  const count = Math.max(1, o.requiredCount ?? 1);
  const t = o.targetId;
  switch (o.type) {
    case 'talkToNPC': return { type: 'talkToNpc', npcId: t };
    case 'collectItem': return { type: 'collectItem', itemId: t, count };
    case 'visitArea': return { type: 'visitArea', tag: t ?? o.relatedAreaId, count };
    case 'inspectObject': return { type: 'inspectObject', objectId: t ?? o.relatedTriggerId };
    case 'discoverYokai': return { type: 'discoverYokai', tag: t || undefined, count };
    case 'recruitYokai': return { type: 'recruitYokai', yokaiId: t || undefined, count };
    case 'defeatYokai': return { type: 'defeatYokai', enemyId: t || undefined, count };
    case 'defeatBoss': return { type: 'defeatBoss', bossId: t };
    case 'completeActivity': return { type: 'completeActivity', tag: t || undefined, count };
    case 'completeDispatchTask': return { type: 'completeDispatchTask', taskId: t || undefined, count };
    case 'unlockDoor': return { type: 'unlockDoor', doorId: t };
    case 'triggerEvent': return { type: 'triggerEvent', eventId: t ?? o.relatedTriggerId };
    case 'reachLocation': return { type: 'reachLocation', areaId: t ?? o.relatedAreaId };
    case 'increaseFriendship': return { type: 'reachFriendshipLevel', yokaiId: t, level: o.requiredCount ?? 1 };
    case 'useTravelGate': return { type: 'useTravelGate', gateId: t ?? o.relatedTriggerId };
    // Phase 6a (POLI port): reachLevel → player-level objective; custom → a manually-fired event flag
    // (event_<id>; complete it from a trigger/dialogue `triggerEvent` effect or any flag set).
    case 'reachLevel': return { type: 'reachPlayerLevel', level: o.requiredCount ?? 1 };
    case 'earnCoins': return { type: 'earnCoins', count: o.requiredCount ?? 1 };
    case 'custom': return { type: 'triggerEvent', eventId: t ?? o.relatedTriggerId ?? o.id };
    default: return { type: 'discoverYokai', count: 1 };
  }
}

function buildRewards(eq: EditorQuest): { items: string[]; expReward: number; yokai: QuestYokaiReward[] } {
  const items: string[] = [];
  let expReward = 0;
  const yokai: QuestYokaiReward[] = [];
  for (const r of eq.rewards) {
    const amount = r.amount ?? 1;
    switch (r.type) {
      case 'exp': expReward += amount; break;
      case 'item': if (r.targetId) for (let i = 0; i < Math.min(amount, 99); i++) items.push(r.targetId); break;
      case 'yokaiExp': yokai.push({ type: 'yokaiExp', amount, yokaiId: r.targetId }); break;
      case 'friendshipExp': yokai.push({ type: 'friendshipExp', amount, yokaiId: r.targetId }); break;
      case 'unlockArea': if (r.targetId) yokai.push({ type: 'unlockArea', areaId: r.targetId }); break;
      case 'codexEntry': if (r.targetId) yokai.push({ type: 'discoverYokai', yokaiId: r.targetId }); break;
      case 'worldFlag': if (r.targetId) yokai.push({ type: 'setWorldFlag', flag: r.targetId }); break;
      case 'unlockQuest': if (r.targetId) yokai.push({ type: 'setWorldFlag', flag: `quest_unlocked_${r.targetId}` }); break;
      case 'activityUnlock': if (r.targetId) yokai.push({ type: 'setWorldFlag', flag: `activity_unlocked_${r.targetId}` }); break;
      case 'currency': yokai.push({ type: 'coins', amount }); break; // Phase 7d — grant real coins (was a dead flag)
    }
  }
  // Quest-level unlock hooks → world flags / area discoveries on completion.
  for (const a of eq.unlocksAreaIds) yokai.push({ type: 'unlockArea', areaId: a });
  for (const q of eq.unlocksQuestIds) yokai.push({ type: 'setWorldFlag', flag: `quest_unlocked_${q}` });
  for (const f of eq.setsWorldFlags) yokai.push({ type: 'setWorldFlag', flag: f });
  return { items, expReward, yokai };
}

export function editorQuestToQuest(eq: EditorQuest): Quest {
  const objectives: QuestObjective[] = eq.objectives.map((o) => {
    const cond = objectiveToCondition(o);
    return {
      id: o.id,
      description: (o.description?.trim() || describeYokaiCondition(cond)) + (o.isOptional ? ' (optional)' : ''),
      isCompleted: false,
      yokaiCondition: cond,
    };
  });
  const { items, expReward, yokai } = buildRewards(eq);
  return {
    id: eq.id,
    title: eq.title,
    description: eq.description,
    objectives,
    rewards: items,
    status: 'NotStarted',
    category: eq.category,
    yokaiRewards: yokai.length ? yokai : undefined,
    source: 'editor',
    requiredPlayerLevel: eq.recommendedLevel,
    expReward: expReward || undefined,
    giverNpcId: eq.startingNPCId,
    prerequisiteQuestIds: eq.prerequisiteQuestIds.length ? eq.prerequisiteQuestIds : undefined,
    // Phase 6a (POLI port) — richer authoring carried into the runtime quest.
    richPrerequisites: eq.prerequisites?.length ? eq.prerequisites : undefined,
    nextQuestId: eq.nextQuestId || undefined,
    autoStartFlag: eq.autoStartFlag || undefined,
    timeLimitSec: eq.timeLimitSec || undefined,
    failFlag: eq.failFlag || undefined,
    repeatable: eq.repeatable || undefined,
    repeatCooldownSec: eq.repeatCooldownSec || undefined,
  };
}

// Register every editor quest into questStore, preserving any existing runtime progress
// (status + per-objective completion) so re-syncing after an edit doesn't reset a quest.
export function syncEditorQuests(): number {
  const qs = useQuestStore.getState();
  const editorQuests = useEditorQuestStore.getState().quests.filter((q) => q.isEnabled !== false);
  for (const eq of editorQuests) {
    const fresh = editorQuestToQuest(eq);
    const existing = qs.getQuestById(eq.id);
    if (existing) {
      fresh.status = existing.status;
      fresh.readyToTurnIn = existing.readyToTurnIn;
      // Phase 6a — keep the runtime timestamps so re-syncing after an edit doesn't reset a quest's
      // time-limit / repeat-cooldown clocks.
      fresh.startedAt = existing.startedAt;
      fresh.lastCompletedAt = existing.lastCompletedAt;
      fresh.objectives = fresh.objectives.map((o) => ({
        ...o,
        isCompleted: existing.objectives.find((e) => e.id === o.id)?.isCompleted ?? false,
      }));
    }
    qs.registerRuntimeQuest(fresh);
  }
  return editorQuests.length;
}

// Resolve a quest by id across all layers: runtime store (seed ∪ generated ∪ synced editor)
// first, else a live-converted (not-yet-synced) editor quest. Used by validators + bindings.
export function getQuest(id: string): Quest | undefined {
  const runtime = useQuestStore.getState().getQuestById(id);
  if (runtime) return runtime;
  const eq = useEditorQuestStore.getState().quests.find((q) => q.id === id || q.code === id);
  return eq ? editorQuestToQuest(eq) : undefined;
}

export interface EditorQuestMarker {
  questId: string;
  objectiveId: string;
  position: [number, number, number];
  reachId?: string; // for reachLocation objectives — the sensor sets reached_<reachId>
  label: string;
  done: boolean;
  // Phase 102 — optional 3D-model marker (like an NPC) + colour + animation.
  modelAssetId?: string;
  color?: string;
  animation?: string;
}

// Markers to render in `areaId`: active editor-quest objectives that carry a markerPosition and
// are linked to this area (relatedAreaId, or the quest's relatedAreaIds).
export function listEditorQuestMarkers(areaId: string): EditorQuestMarker[] {
  const quests = useEditorQuestStore.getState().quests;
  const runtime = useQuestStore.getState().quests;
  const out: EditorQuestMarker[] = [];
  for (const eq of quests) {
    const rq = runtime[eq.id];
    if (!rq || rq.status !== 'InProgress') continue;
    for (const o of eq.objectives) {
      if (!o.markerPosition) continue;
      const inArea = o.relatedAreaId ? o.relatedAreaId === areaId : eq.relatedAreaIds.includes(areaId);
      if (!inArea) continue;
      const done = rq.objectives.find((x) => x.id === o.id)?.isCompleted ?? false;
      out.push({
        questId: eq.id,
        objectiveId: o.id,
        position: o.markerPosition,
        reachId: o.type === 'reachLocation' ? (o.targetId ?? o.relatedAreaId) : undefined,
        label: o.description?.trim() || o.type,
        done,
        modelAssetId: o.markerModelAssetId,
        color: o.markerColor,
        animation: o.markerAnimation,
      });
    }
  }
  return out;
}
