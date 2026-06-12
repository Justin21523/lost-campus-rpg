import { useEditorToolStore } from '../../stores/editorToolStore';
import { TOOL_CATEGORIES, type ToolCategory } from '../../types/tool';
import { SOURCE_CONFIDENCES, type SourceConfidence } from '../../types/sourceConfidence';
import { Field, inp, lbl, csv, parseCsv } from './editorShared';

// 🛠 Tools — author rescue/utility tools + skill-tree prerequisites. CRUD + per-tool tuning. Ported from POLI.
export const ToolEditorTab = () => {
  const tools = useEditorToolStore((s) => s.tools);
  const selectedId = useEditorToolStore((s) => s.selectedId);
  const st = useEditorToolStore.getState();
  const sel = tools.find((t) => t.id === selectedId) ?? null;

  return (
    <div className="space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <span className={lbl}>🛠 Tools ({tools.length})</span>
        <button onClick={() => st.addTool()} className="rounded bg-emerald-700/30 px-2 py-1 text-[11px] text-emerald-100 hover:bg-emerald-700/50">➕ tool</button>
      </div>
      <div className="flex flex-wrap gap-1">
        {tools.map((t) => (
          <button key={t.id} onClick={() => st.selectTool(t.id)} className={`rounded px-2 py-1 text-[11px] ${selectedId === t.id ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>{t.icon} {t.name}</button>
        ))}
      </div>
      {tools.length === 0 && <div className="text-slate-500">No tools yet. Click “➕ tool”.</div>}

      {sel && (
        <div className="space-y-1.5 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
          <div className="flex items-center gap-2">
            <input value={sel.icon} onChange={(e) => st.updateTool(sel.id, { icon: e.target.value })} className={inp + ' w-12 text-center'} />
            <input value={sel.name} onChange={(e) => st.updateTool(sel.id, { name: e.target.value })} className={inp + ' flex-1'} placeholder="tool name" />
            <button onClick={() => st.removeTool(sel.id)} className="rounded px-1 text-[11px] text-rose-400 hover:bg-slate-800">🗑</button>
          </div>
          <Field label="description"><textarea value={sel.description} onChange={(e) => st.updateTool(sel.id, { description: e.target.value })} rows={2} className={inp} /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="category"><select value={sel.category ?? 'utility'} onChange={(e) => st.updateTool(sel.id, { category: e.target.value as ToolCategory })} className={inp}>{TOOL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></Field>
            <Field label="source confidence"><select value={sel.sourceConfidence} onChange={(e) => st.updateTool(sel.id, { sourceConfidence: e.target.value as SourceConfidence })} className={inp}>{SOURCE_CONFIDENCES.map((s) => <option key={s} value={s}>{s}</option>)}</select></Field>
            <Field label="unlock level"><input type="number" value={sel.unlockLevel} onChange={(e) => st.updateTool(sel.id, { unlockLevel: parseInt(e.target.value) || 0 })} className={inp} /></Field>
            <Field label="unlock trust"><input type="number" value={sel.unlockTrustWithJin} onChange={(e) => st.updateTool(sel.id, { unlockTrustWithJin: parseInt(e.target.value) || 0 })} className={inp} /></Field>
            <Field label="cooldown (s)"><input type="number" step={0.5} value={sel.cooldownSec ?? 0} onChange={(e) => st.updateTool(sel.id, { cooldownSec: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
            <Field label="max upgrade"><input type="number" value={sel.maxUpgrade ?? 0} onChange={(e) => st.updateTool(sel.id, { maxUpgrade: parseInt(e.target.value) || 0 })} className={inp} /></Field>
          </div>
          <Field label="prerequisites (tool ids, csv)"><input value={csv(sel.prerequisites)} onChange={(e) => st.updateTool(sel.id, { prerequisites: parseCsv(e.target.value) })} className={inp} placeholder="(none)" /></Field>
        </div>
      )}
    </div>
  );
};
