import { useQuestStore } from '../../stores/questStore';
import { useQuestDirectorStore } from '../../stores/questDirectorStore';
import { refillQuestBoard } from '../../game/quest/questDirectorEngine';

// Phase 95 — Editor Hub 📜 Quest tab: admin view for the auto Quest Director.
// Tune the supply config, force a refill, inspect generated quests, and clear them.
// Player-facing acceptance happens on the in-game Quest Board (Quests panel).

const inp = 'w-16 rounded bg-slate-800 px-1.5 py-0.5 text-right text-[11px] text-slate-100';

export const QuestDirectorPanel = () => {
  const d = useQuestDirectorStore();
  const quests = useQuestStore((s) => s.quests);

  const generated = Object.values(quests).filter((q) => q.source === 'generated');
  const available = generated.filter((q) => q.status === 'NotStarted');
  const active = generated.filter((q) => q.status === 'InProgress');
  const completed = generated.filter((q) => q.status === 'Completed');

  return (
    <div className="space-y-4 text-sm">
      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-violet-300">Auto Quest Director</h3>
        <label className="flex items-center gap-2 text-xs text-slate-300">
          <input type="checkbox" checked={d.enabled} onChange={(e) => d.setEnabled(e.target.checked)} className="accent-violet-500" />
          Enable: keep the quest board stocked with enough available quests (LLM first, falls back to templates)
        </label>
        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400">
          <label className="flex items-center justify-between gap-1">Target available <input type="number" min={0} max={12} value={d.targetAvailable} onChange={(e) => d.setConfig({ targetAvailable: parseInt(e.target.value, 10) || 0 })} className={inp} /></label>
          <label className="flex items-center justify-between gap-1">Active cap <input type="number" min={0} max={20} value={d.maxActiveGenerated} onChange={(e) => d.setConfig({ maxActiveGenerated: parseInt(e.target.value, 10) || 0 })} className={inp} /></label>
          <label className="flex items-center justify-between gap-1">Check interval (s) <input type="number" min={15} value={d.checkIntervalSec} onChange={(e) => d.setConfig({ checkIntervalSec: parseInt(e.target.value, 10) || 90 })} className={inp} /></label>
          <label className="flex items-center justify-between gap-1">Level window ± <input type="number" min={0} max={20} value={d.levelWindow} onChange={(e) => d.setConfig({ levelWindow: parseInt(e.target.value, 10) || 0 })} className={inp} /></label>
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-400">
          <input type="checkbox" checked={d.useLLM} onChange={(e) => d.setConfig({ useLLM: e.target.checked })} className="accent-violet-500" />
          Use the local LLM to generate (uncheck for offline templates only)
        </label>
        <div className="flex items-center gap-2">
          <button onClick={() => { void refillQuestBoard({ force: true }); }} disabled={d.busy} className="rounded-md border border-emerald-700/50 bg-emerald-700/20 px-3 py-1 text-xs font-semibold text-emerald-100 hover:bg-emerald-700/30 disabled:opacity-50">{d.busy ? 'Generating…' : '🔄 Refill now'}</button>
          <button onClick={() => useQuestStore.getState().clearRuntimeQuests()} className="rounded-md border border-red-700/50 bg-red-700/15 px-3 py-1 text-xs text-red-100 hover:bg-red-700/25">🗑 Clear generated</button>
        </div>
      </section>

      <section className="space-y-1.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-violet-300">Generated quests · Available {available.length} · In progress {active.length} · Completed {completed.length}</h3>
        <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
          {generated.length === 0 && <p className="px-1 py-3 text-xs text-slate-500">No generated quests yet. Press "Refill now" or wait for the director to produce them.</p>}
          {generated.map((q) => (
            <div key={q.id} className="flex items-center gap-2 rounded bg-slate-900/50 px-2 py-1 text-xs">
              <span className="flex-1 truncate text-slate-200">{q.title}</span>
              <span className="text-[9px] text-slate-500">Lv{q.requiredPlayerLevel ?? 1}+ · {q.category}</span>
              <span className={`rounded px-1.5 py-0.5 text-[9px] ${q.status === 'Completed' ? 'bg-green-900/50 text-green-300' : q.status === 'InProgress' ? 'bg-yellow-900/50 text-yellow-300' : 'bg-slate-700 text-slate-300'}`}>{q.status}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
