import { useQuestStore } from '../../stores/questStore';
import { evaluateSpiritObjective } from './spiritQuestEvaluator';

// Phase 39 — re-evaluate all spirit-driven quest objectives and auto-complete
// quests whose objectives are all satisfied. Derived from live state, so it is
// safe to call after any relevant event (and on load).

let running = false;

function evaluateOnce(): boolean {
  const quest = useQuestStore.getState();
  let changed = false;

  for (const q of Object.values(quest.quests)) {
    if (q.status !== 'InProgress') continue;

    // Update spirit-driven objectives from live state.
    for (const obj of q.objectives) {
      if (!obj.spiritCondition) continue;
      const { done } = evaluateSpiritObjective(obj.spiritCondition);
      if (done !== obj.isCompleted) {
        useQuestStore.getState().updateObjective(q.id, obj.id, done);
        changed = true;
      }
    }

    // When every objective is done: a generated quest with a giver NPC waits for turn-in
    // (report back in person); everything else (seed quests) auto-completes as before.
    const fresh = useQuestStore.getState().quests[q.id];
    // Phase 101 — editor-authored quests behave like generated ones (turn in to a giver NPC).
    const hasGiverFlow = (fresh?.source === 'generated' || fresh?.source === 'editor') && !!fresh?.giverNpcId;
    if (fresh && fresh.status === 'InProgress' && fresh.objectives.every((o) => o.isCompleted)) {
      if (hasGiverFlow && !fresh.readyToTurnIn) {
        useQuestStore.getState().markReadyToTurnIn(q.id);
        changed = true;
      } else if (!hasGiverFlow) {
        useQuestStore.getState().completeQuest(q.id);
        changed = true;
      }
    }
  }

  return changed;
}

export function notifySpiritQuestProgress(): void {
  if (running) return; // re-entrancy guard; the outer loop will re-scan
  running = true;
  try {
    for (let pass = 0; pass < 6; pass++) {
      if (!evaluateOnce()) break;
    }
  } finally {
    running = false;
  }
}
