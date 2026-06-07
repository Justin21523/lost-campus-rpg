import { useState } from 'react';
import { useActivityDirectorStore } from '../../stores/activityDirectorStore';
import { useActivityStore } from '../../stores/activityStore';
import { requestActivitySuggestion, startSuggestedActivity } from '../../game/activity/llm/activityDirector';

// Phase 83 — dev UI for the LLM Activity Director. Suggest / Preview / Start /
// Reject. The LLM only suggests a type + flavour; the system starts a real
// activity definition. Rendered inside the Activity Debug panel.

export function ActivityDirectorPanel() {
  const suggestion = useActivityDirectorStore((s) => s.suggestion);
  const inFlight = useActivityDirectorStore((s) => s.inFlight);
  const enabled = useActivityDirectorStore((s) => s.enabled);
  const setEnabled = useActivityDirectorStore((s) => s.setEnabled);
  const clear = useActivityDirectorStore((s) => s.clear);
  const activeActivity = useActivityStore((s) => s.activeActivity);
  const [busy, setBusy] = useState(false);

  const onSuggest = async () => {
    setBusy(true);
    try { await requestActivitySuggestion(); } finally { setBusy(false); }
  };

  const isLlm = suggestion && suggestion.modelName !== 'fallback';

  return (
    <div className="mt-3 rounded-lg border border-indigo-300/30 bg-slate-800/60 p-2">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-black text-indigo-200">🎬 Activity Director</span>
        <button
          type="button"
          onClick={() => setEnabled(!enabled)}
          className={`rounded px-2 py-0.5 text-[0.65rem] font-bold ${enabled ? 'bg-emerald-500/30 text-emerald-100' : 'bg-slate-600/50 text-slate-300'}`}
        >
          {enabled ? 'LLM on' : 'LLM off'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onSuggest}
          disabled={busy || inFlight}
          className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-bold text-white hover:bg-indigo-500 disabled:opacity-40"
        >
          {busy || inFlight ? 'Thinking…' : 'Suggest Activity'}
        </button>
        <button
          type="button"
          onClick={() => { startSuggestedActivity(); }}
          disabled={!suggestion?.startableActivityId || !!activeActivity}
          className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-bold text-white hover:bg-emerald-500 disabled:opacity-40"
        >
          Start Suggested
        </button>
        <button
          type="button"
          onClick={clear}
          disabled={!suggestion}
          className="col-span-2 rounded-lg bg-slate-700 px-3 py-2 text-sm font-bold text-white hover:bg-slate-600 disabled:opacity-40"
        >
          Reject Suggestion
        </button>
      </div>

      {/* Preview */}
      {suggestion && (
        <div className="mt-2 rounded-lg bg-black/40 px-2.5 py-2 text-xs text-slate-200">
          <div className="mb-1 flex items-center gap-2">
            <span className="font-bold text-amber-200">{suggestion.activityTitle || '(untitled)'}</span>
            <span className="rounded bg-slate-700 px-1.5 py-0.5 text-[0.6rem]">{suggestion.suggestedActivityType ?? 'invalid'}</span>
            <span className={`ml-auto rounded px-1.5 py-0.5 text-[0.6rem] font-bold ${isLlm ? 'bg-emerald-500/30 text-emerald-100' : 'bg-slate-600/50 text-slate-200'}`}>
              {isLlm ? `AI · ${suggestion.modelName}` : 'fallback'}
            </span>
          </div>
          {suggestion.introNarration && <p className="mb-1 italic text-slate-300">“{suggestion.introNarration}”</p>}
          {suggestion.rivalLines.slice(0, 2).map((l, i) => (
            <p key={i} className="text-rose-200">🗯 {l}</p>
          ))}
          {suggestion.suggestedTags.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1">
              {suggestion.suggestedTags.map((t) => (
                <span key={t} className="rounded bg-slate-700 px-1.5 py-0.5 text-[0.6rem] text-slate-300">#{t}</span>
              ))}
            </div>
          )}
          {!suggestion.startableActivityId && <p className="mt-1 text-[0.65rem] text-rose-300">No startable activity for this type.</p>}
          {suggestion.droppedReasons.length > 0 && <p className="mt-1 text-[0.6rem] text-slate-500">dropped: {suggestion.droppedReasons.join('; ')}</p>}
        </div>
      )}
    </div>
  );
}
