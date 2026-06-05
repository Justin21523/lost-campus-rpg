import { useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { useDispatchStore } from '../stores/dispatchStore';
import { SEED_ITEMS } from '../data/items';

const itemName = (id: string): string => SEED_ITEMS.find((i) => i.id === id)?.name ?? id;

export const DispatchResultToast = () => {
  const result = useDispatchStore((s) => s.lastResult);
  const dismiss = useDispatchStore((s) => s.dismissResult);
  const llmReport = useDispatchStore((s) => s.lastLLMReport);
  const currentLLM = llmReport?.taskId === result?.taskId ? llmReport?.data : null;

  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(dismiss, 4500);
    return () => clearTimeout(timer);
  }, [result, dismiss]);

  if (!result) return null;

  const ring = result.success ? 'border-emerald-400' : 'border-amber-400';
  const bg = result.success ? 'from-emerald-500/25 to-emerald-500/10' : 'from-amber-500/25 to-amber-500/10';
  const icon = result.success ? '📦' : '💨';

  const itemText = result.grantedItems
    .map((it) => `${itemName(it.itemId)}${it.qty > 1 ? ` ×${it.qty}` : ''}`)
    .join(', ');

  return (
    <div className="absolute top-28 left-1/2 z-[75] -translate-x-1/2 pointer-events-none w-[min(90vw,28rem)]">
      <div className={`rounded-xl border-2 bg-gradient-to-b ${ring} ${bg} px-5 py-3 text-slate-50 shadow-2xl backdrop-blur-sm`}>
        <div className="flex items-start gap-3">
          <span className="text-2xl leading-none">{icon}</span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-widest opacity-70">
              Dispatch · {Math.round(result.rolledChance * 100)}% chance
            </p>
            <p className="text-sm font-bold leading-tight">{result.message}</p>
            <ul className="mt-1 space-y-0.5 text-xs opacity-90">
              {itemText && <li>• Items: {itemText}</li>}
              {result.exp > 0 && <li>• +{result.exp} EXP</li>}
              {result.friendshipExp > 0 && <li>• +{result.friendshipExp} Friendship</li>}
              {result.questEffects.length > 0 && <li>• Quest progress updated</li>}
              {result.flags.length > 0 && <li>• Unlocked: {result.flags.join(', ')}</li>}
              {result.bossWeakening.length > 0 && <li>• Boss weakened</li>}
              {result.codexClues.length > 0 && <li>• Codex clue found</li>}
            </ul>
            {currentLLM && (
              <div className="mt-1.5 rounded border border-violet-700/30 bg-violet-950/20 px-2 py-1.5">
                <div className="mb-0.5 flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-violet-400" />
                  <span className="text-[9px] font-semibold uppercase tracking-widest text-violet-400">
                    Mission Report
                  </span>
                </div>
                <p className="text-xs text-violet-200">{currentLLM.shortSummary}</p>
                {currentLLM.yokaiCommentLines?.map((line, i) => (
                  <p key={i} className="mt-0.5 text-[10px] italic text-slate-400">
                    &ldquo;{line}&rdquo;
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
