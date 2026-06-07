import { useActivityStore } from '../../stores/activityStore';
import { useActivityDirectorStore } from '../../stores/activityDirectorStore';
import { getActivityDefinition } from '../../data/activities';

// Phase 77 — result screen shown when the activity is completed or failed.
// Displays outcome, ranking, and the rewards the SYSTEM granted.

const OUTCOME_LABEL: Record<string, string> = {
  win: 'Victory!',
  lose: 'Defeated…',
  draw: 'Draw',
  cancelled: 'Cancelled',
};

function rewardLabel(r: { rewardType: string; exp?: number; friendshipExp?: number; yokaiExp?: number; itemId?: string; unlockFlag?: string; quantity: number }): string {
  switch (r.rewardType) {
    case 'exp': return `+${r.exp} EXP`;
    case 'friendshipExp': return `+${r.friendshipExp} Friendship`;
    case 'yokaiExp': return `+${r.yokaiExp ?? ''} Yokai EXP`.trim();
    case 'item': return `${r.itemId} ×${r.quantity}`;
    case 'unlockFlag': return `Unlocked: ${r.unlockFlag}`;
    default: return r.rewardType;
  }
}

export function ActivityResultPanel() {
  const active = useActivityStore((s) => s.activeActivity);
  const clearActiveActivity = useActivityStore((s) => s.clearActiveActivity);
  const directorCommentary = useActivityDirectorStore((s) => s.resultCommentary);

  if (!active || (active.status !== 'completed' && active.status !== 'failed') || !active.result) return null;
  const result = active.result;
  const raceResult = active.raceState?.result; // Phase 78 — reserved LLM lines live here
  const rushResult = active.rushState?.result; // Phase 79 — reserved LLM lines live here
  const collectionResult = active.collectionState?.result; // Phase 80
  const hideSeekResult = active.hideSeekState?.result; // Phase 80
  const defenseResult = active.defenseState?.result; // Phase 81
  // Phase 84 — authored commentary fallback when the LLM director isn't used.
  const commentary = directorCommentary ?? getActivityDefinition(active.definitionId)?.fallbackResultText ?? null;
  const nameOf = (id: string) => active.participants.find((p) => p.participantId === id)?.displayName ?? id;

  return (
    <div className="pointer-events-auto absolute inset-0 z-[65] flex items-center justify-center bg-black/70 px-4">
      <div className="w-full max-w-md rounded-2xl border-2 border-amber-300/40 bg-slate-900 p-6 text-center text-white shadow-2xl">
        <h3 className="text-3xl font-black text-amber-200">{OUTCOME_LABEL[result.outcome] ?? result.outcome}</h3>
        <p className="mt-1 text-sm text-slate-300">{result.narrativeSummary}</p>
        {result.llmGeneratedSummary && <p className="mt-1 text-xs italic text-indigo-200">“{result.llmGeneratedSummary}”</p>}
        {commentary && <p className="mt-1 text-xs italic text-indigo-200">🎬 “{commentary}”</p>}
        {/* Phase 78 — reserved LLM race commentary (populated in a later phase). */}
        {raceResult?.llmResultCommentary && <p className="mt-1 text-xs italic text-indigo-200">“{raceResult.llmResultCommentary}”</p>}
        {raceResult?.rivalTauntLines?.map((line, i) => (
          <p key={`r-${i}`} className="text-xs italic text-rose-200">“{line}”</p>
        ))}
        {rushResult?.llmResultCommentary && <p className="mt-1 text-xs italic text-indigo-200">“{rushResult.llmResultCommentary}”</p>}
        {rushResult && <p className="mt-1 text-xs text-slate-400">Total enemies defeated: {rushResult.totalKills}</p>}
        {rushResult?.rivalTauntLines?.map((line, i) => (
          <p key={`u-${i}`} className="text-xs italic text-rose-200">“{line}”</p>
        ))}
        {collectionResult?.llmResultCommentary && <p className="mt-1 text-xs italic text-indigo-200">“{collectionResult.llmResultCommentary}”</p>}
        {hideSeekResult && <p className="mt-1 text-xs text-slate-400">Targets found: {hideSeekResult.foundCount}/{hideSeekResult.totalTargets}</p>}
        {hideSeekResult?.llmResultCommentary && <p className="mt-1 text-xs italic text-indigo-200">“{hideSeekResult.llmResultCommentary}”</p>}
        {defenseResult && <p className="mt-1 text-xs text-slate-400">Waves cleared: {defenseResult.wavesCleared}/{defenseResult.waveCount} · Core HP: {defenseResult.coreHpRemaining}</p>}
        {defenseResult?.llmResultCommentary && <p className="mt-1 text-xs italic text-indigo-200">“{defenseResult.llmResultCommentary}”</p>}

        {/* Ranking */}
        <div className="mt-4 text-left">
          <div className="mb-1 text-xs font-bold text-slate-400">Ranking</div>
          <ol className="space-y-0.5 text-sm">
            {result.ranking.map((id, i) => (
              <li key={id} className="flex justify-between">
                <span>{i + 1}. {nameOf(id)}</span>
                <span className="font-mono text-slate-400">{result.scoreSummary[id] ?? 0}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Rewards */}
        <div className="mt-4 text-left">
          <div className="mb-1 text-xs font-bold text-slate-400">Rewards</div>
          {result.rewards.length === 0 ? (
            <p className="text-sm text-slate-500">No rewards.</p>
          ) : (
            <ul className="space-y-0.5 text-sm text-emerald-300">
              {result.rewards.map((r) => (
                <li key={r.id}>✦ {rewardLabel(r)}</li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          onClick={clearActiveActivity}
          className="mt-6 w-full rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 px-6 py-3 text-base font-bold text-slate-900 shadow-lg hover:from-amber-300"
        >
          Close
        </button>
      </div>
    </div>
  );
}
