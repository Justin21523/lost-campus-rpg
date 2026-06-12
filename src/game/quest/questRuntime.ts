import { useQuestStore, setQuestConditionGate } from '../../stores/questStore';
import { useFlagStore } from '../../stores/flagStore';
import { evaluateCondition } from '../evaluateCondition';

// Phase 6a (POLI port) — quest runtime glue that lives in the game layer (so it can use evaluateCondition,
// which the store cannot import without a cycle). bootQuestRuntime() injects the rich-prerequisite gate;
// tickQuestRuntime() is called on a relaxed cadence by QuestDirectorController to drive the time-based and
// flag-based quest transitions (time-limit fail, autoStartFlag start, repeatable cooldown reset).

let booted = false;

export function bootQuestRuntime(): void {
  if (booted) return;
  booted = true;
  // Rich prerequisites pass only when every DialogueCondition holds.
  setQuestConditionGate((conds) => conds.every((c) => evaluateCondition(c)));
}

export function tickQuestRuntime(): void {
  const qs = useQuestStore.getState();
  const now = Date.now();
  for (const q of Object.values(qs.quests)) {
    // Time-limit fail: still InProgress past its window → Failed (recoverable; sets failFlag).
    if (q.status === 'InProgress' && q.timeLimitSec && q.startedAt && now > q.startedAt + q.timeLimitSec * 1000) {
      qs.failQuest(q.id);
      continue;
    }
    // Repeatable cooldown: a completed repeatable quest returns to NotStarted once its cooldown elapses.
    if (q.repeatable && q.status === 'Completed' && q.lastCompletedAt && q.repeatCooldownSec
        && now > q.lastCompletedAt + q.repeatCooldownSec * 1000) {
      qs.resetRepeatable(q.id);
      continue;
    }
    // Auto-start on flag: a NotStarted quest whose autoStartFlag is set (and prereqs met) begins.
    if (q.status === 'NotStarted' && q.autoStartFlag && useFlagStore.getState().hasFlag(q.autoStartFlag) && qs.arePrereqsMet(q)) {
      qs.startQuest(q.id);
    }
  }
}
