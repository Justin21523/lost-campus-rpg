import { useMemo, useState } from 'react';
import { useEditorQuestStore } from '../../stores/editorQuestStore';
import { QuestInspector } from './QuestInspector';

// Phase 101 — hand-authored quest editor (Editor Hub 📜 → Authoring). Left: quest list with
// add / duplicate / delete. Right: full QuestInspector. Editor quests sync into the live game
// via the inspector's "Sync to game" button; runtime/UI/save then treat them like any quest.
// Phase 10a — a search box filters the list (caps rendered rows at the campus-pack scale).
export const QuestEditorPanel = () => {
  const quests = useEditorQuestStore((s) => s.quests);
  const selectedId = useEditorQuestStore((s) => s.selectedQuestId);
  const selectQuest = useEditorQuestStore((s) => s.selectQuest);
  const addQuest = useEditorQuestStore((s) => s.addQuest);
  const removeQuest = useEditorQuestStore((s) => s.removeQuest);
  const eq = quests.find((q) => q.id === selectedId) ?? null;
  const [search, setSearch] = useState('');
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return quests;
    return quests.filter((x) => `${x.title} ${x.code} ${x.id} ${x.category}`.toLowerCase().includes(q));
  }, [quests, search]);

  return (
    <div className="flex h-full gap-3 text-sm">
      <div className="flex w-52 shrink-0 flex-col">
        <button onClick={() => addQuest()} className="mb-1.5 w-full rounded-md border border-emerald-700/50 bg-emerald-700/20 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-700/30">+ New quest</button>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="search quests…" className="mb-1 w-full rounded bg-slate-800 px-2 py-1 text-xs text-slate-100" />
        <p className="mb-1 text-[10px] text-slate-500">Authored quests · {shown.length}/{quests.length}</p>
        <div className="flex-1 overflow-y-auto pr-1">
          {shown.map((q) => (
            <div key={q.id} className={`mb-0.5 flex w-full items-center gap-1 rounded px-2 py-1 text-xs ${selectedId === q.id ? 'bg-amber-600/30 text-amber-100' : 'text-slate-300 hover:bg-slate-800'}`}>
              <button onClick={() => selectQuest(q.id)} className="flex min-w-0 flex-1 items-center gap-1 text-left">
                <span className="flex-1 truncate">{q.title}</span>
                <span className="text-[9px] text-slate-500">{q.objectives.length}◎</span>
              </button>
              <button onClick={() => { if (window.confirm(`Delete quest "${q.title}"?`)) removeQuest(q.id); }} title="Delete quest" className="shrink-0 rounded px-1 text-red-300 hover:bg-red-700/30">🗑</button>
            </div>
          ))}
          {shown.length === 0 && <p className="px-2 py-3 text-xs text-slate-500">{quests.length === 0 ? 'No authored quests yet — add one above.' : 'No quests match the search.'}</p>}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        {eq ? <QuestInspector eq={eq} /> : <div className="flex h-full items-center justify-center text-sm text-slate-500">Select a quest, or add one.</div>}
      </div>
    </div>
  );
};
