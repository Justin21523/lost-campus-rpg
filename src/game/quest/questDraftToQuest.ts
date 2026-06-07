import type { Quest } from '../../types/quest';
import type { QuestDraftData, QuestObjectiveDraft } from '../../types/llm';
import type { QuestCategory, YokaiQuestCondition } from '../../types/yokaiQuest';
import { describeYokaiCondition, evaluateYokaiObjective } from './yokaiQuestEvaluator';

// Phase 95 — shared mapping from an LLM QuestDraftData to a runtime Quest. Used by
// both the dev Quest Draft panel and the auto Quest Director. Draft objectives are
// mapped onto yokaiCondition objectives wherever possible (snapshotting current
// progress as current+delta) so the existing tracker auto-completes them; objective
// types with no live-trackable condition are dropped, and if nothing maps we inject
// a small "discover one more yokai" objective so the quest stays completable.

let seq = 0;

const VALID_CATEGORIES = new Set<QuestCategory>(['main', 'side', 'friendship', 'dispatch', 'boss', 'exploration', 'daily']);

function currentOf(cond: YokaiQuestCondition): number {
  return evaluateYokaiObjective(cond).current;
}

function mapObjective(obj: QuestObjectiveDraft): YokaiQuestCondition | null {
  const tc = Math.max(1, obj.targetCount ?? 1);
  switch (obj.type) {
    case 'discoverYokai':
      return { type: 'discoverYokai', count: currentOf({ type: 'discoverYokai' }) + tc };
    case 'recruitYokai':
      return { type: 'recruitYokai', count: currentOf({ type: 'recruitYokai' }) + tc };
    case 'collectItem':
      if (!obj.targetId) return null;
      return { type: 'collectFoodForYokai', itemId: obj.targetId, count: currentOf({ type: 'collectFoodForYokai', itemId: obj.targetId }) + tc };
    case 'completeDispatchTask':
      return { type: 'completeDispatchTask', count: currentOf({ type: 'completeDispatchTask' }) + tc };
    case 'defeatYokai':
      return obj.targetId
        ? { type: 'defeatYokai', enemyId: obj.targetId }
        : { type: 'defeatYokai', count: currentOf({ type: 'defeatYokai' }) + tc };
    case 'visitArea':
      return obj.targetId ? { type: 'visitArea', tag: obj.targetId } : { type: 'visitArea', count: currentOf({ type: 'visitArea' }) + 1 };
    case 'talkToNPC':
      return obj.targetId ? { type: 'talkToNpc', npcId: obj.targetId } : null;
    default:
      // inspectObject / unlockDoor / triggerEvent — no live-trackable condition; dropped
      // (handled by the fallback below).
      return null;
  }
}

export interface QuestDraftToQuestOpts {
  zoneId?: string;
  status?: Quest['status']; // default 'NotStarted' (board); panel may pass 'InProgress'
  titlePrefix?: string;     // e.g. '[LLM] '
}

export function questDraftToQuest(draft: QuestDraftData, opts?: QuestDraftToQuestOpts): Quest {
  const id = `gen_llm_${Date.now().toString(36)}_${++seq}`;
  const conditions = draft.objectives.map(mapObjective).filter((c): c is YokaiQuestCondition => !!c);
  if (conditions.length === 0) {
    conditions.push({ type: 'discoverYokai', count: currentOf({ type: 'discoverYokai' }) + 1 });
  }
  const category = (VALID_CATEGORIES.has(draft.category as QuestCategory) ? draft.category : 'side') as QuestCategory;
  const playerLevel = Math.max(1, draft.requiredPlayerLevel || 1);
  return {
    id,
    title: `${opts?.titlePrefix ?? ''}${draft.title}`,
    description: draft.description,
    objectives: conditions.map((cond, i) => ({
      id: `${id}_obj_${i}`,
      description: describeYokaiCondition(cond),
      isCompleted: false,
      yokaiCondition: cond,
    })),
    // Only keep reward strings that look like real item ids (avoids junk inventory).
    rewards: (draft.rewards ?? []).filter((r) => typeof r === 'string' && r.startsWith('item_')),
    status: opts?.status ?? 'NotStarted',
    category,
    source: 'generated',
    requiredPlayerLevel: draft.requiredPlayerLevel || 1,
    originZoneId: opts?.zoneId ?? draft.recommendedAreaId,
    expReward: 40 + playerLevel * 6,
    createdAt: Date.now(),
    expiresAt: Date.now() + 20 * 60 * 1000,
  };
}
