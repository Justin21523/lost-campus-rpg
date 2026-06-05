import { useEffect, useRef } from 'react';
import { useDispatchStore } from '../../stores/dispatchStore';
import { generateDispatchReport } from '../../services/llmService';
import { DISPATCH_TASKS } from '../../data/dispatchTasks';
import { SEED_AREAS } from '../../data/areas';

export const LLMDispatchNarrator = () => {
  const lastResult = useDispatchStore((s) => s.lastResult);
  const seenKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!lastResult) return;
    const key = `${lastResult.taskId}_${lastResult.success}`;
    if (seenKeyRef.current === key) return;
    seenKeyRef.current = key;

    const task = DISPATCH_TASKS.find((t) => t.id === lastResult.taskId);
    const zone = SEED_AREAS.find((a) => a.id === task?.targetZoneId);

    const rewardStrings: string[] = [];
    if (lastResult.grantedItems.length > 0) {
      rewardStrings.push(`items: ${lastResult.grantedItems.map((i) => i.itemId).join(', ')}`);
    }
    if (lastResult.exp > 0) rewardStrings.push(`${lastResult.exp} EXP`);
    if (lastResult.friendshipExp > 0) rewardStrings.push(`${lastResult.friendshipExp} friendship`);

    generateDispatchReport({
      taskTitle: lastResult.taskTitle,
      taskType: task?.taskType ?? 'dispatch',
      zoneName: zone?.name ?? task?.targetZoneId ?? '',
      success: lastResult.success,
      rewards: rewardStrings,
      discoveredClues: lastResult.codexClues,
      bossWeakeningEffects: lastResult.bossWeakening.map(
        (b) => `${b.bossId}: ${Math.round((b.weakenPercent ?? 0) * 100)}%`,
      ),
      tone: 'adventurous',
      maxLength: 200,
    })
      .then((result) => {
        useDispatchStore.getState().setLastLLMReport(lastResult.taskId, result);
      })
      .catch(() => {
        // Silent fail — mechanical result remains the fallback
      });
  }, [lastResult?.taskId, lastResult?.success]);

  return null;
};
