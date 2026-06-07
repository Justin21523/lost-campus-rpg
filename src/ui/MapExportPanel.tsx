import { useMemo, useState } from 'react';
import { listExportableAreas, buildMapExport } from '../game/export/mapExport';

// Phase 104 — right-side panel: pick areas, then export a self-describing map JSON (legend +
// model catalog + per-area object placements) for feeding to an AI to design levels.

export const MapExportPanel = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const areas = useMemo(() => listExportableAreas(), []);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [includeEdits, setIncludeEdits] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const toggle = (id: string) => setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const flash = (m: string) => { setMsg(m); window.setTimeout(() => setMsg(null), 2500); };
  const ids = () => [...selected];

  const doExport = (): string | null => {
    if (selected.size === 0) { flash('Select at least one area.'); return null; }
    return JSON.stringify(buildMapExport(ids(), { includeEditorEdits: includeEdits }), null, 2);
  };
  const download = () => {
    const json = doExport(); if (!json) return;
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lost-yokai-map_${selected.size}-areas_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash(`Exported ${selected.size} area(s).`);
  };
  const copy = async () => {
    const json = doExport(); if (!json) return;
    try { await navigator.clipboard.writeText(json); flash('Copied JSON to clipboard.'); }
    catch { flash('Clipboard blocked — use Download instead.'); }
  };

  return (
    <div className="pointer-events-auto absolute right-3 top-16 z-[80] flex max-h-[78vh] w-72 flex-col rounded-2xl border border-cyan-700/50 bg-slate-950/97 text-slate-200 shadow-2xl">
      <div className="flex items-center gap-2 border-b border-slate-800 px-3 py-2">
        <span className="flex-1 text-sm font-bold text-cyan-100">🗺 Map Data Export</span>
        <button onClick={onClose} aria-label="Close" className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white">✕</button>
      </div>

      <div className="flex items-center gap-2 px-3 py-1.5 text-[11px]">
        <button onClick={() => setSelected(new Set(areas.map((a) => a.id)))} className="rounded bg-slate-800 px-2 py-0.5 hover:bg-slate-700">Select all</button>
        <button onClick={() => setSelected(new Set())} className="rounded bg-slate-800 px-2 py-0.5 hover:bg-slate-700">None</button>
        <span className="ml-auto text-slate-500">{selected.size}/{areas.length}</span>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {areas.map((a) => (
          <label key={a.id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-xs hover:bg-slate-800/60">
            <input type="checkbox" checked={selected.has(a.id)} onChange={() => toggle(a.id)} className="accent-cyan-500" />
            <span className="flex-1 truncate">{a.name}</span>
            {a.generated && <span className="rounded bg-violet-700/30 px-1 text-[9px] text-violet-200">gen</span>}
          </label>
        ))}
      </div>

      <div className="border-t border-slate-800 px-3 py-2">
        <label className="mb-2 flex items-center gap-2 text-[11px] text-slate-300">
          <input type="checkbox" checked={includeEdits} onChange={(e) => setIncludeEdits(e.target.checked)} className="accent-cyan-500" />
          Include editor edits (F1 placements)
        </label>
        <div className="flex gap-2">
          <button onClick={download} className="flex-1 rounded-md border border-cyan-700/50 bg-cyan-700/25 px-3 py-1.5 text-sm font-semibold text-cyan-100 hover:bg-cyan-700/35">⬇ Export JSON</button>
          <button onClick={copy} className="rounded-md border border-slate-600 bg-slate-800/70 px-3 py-1.5 text-sm font-semibold text-slate-100 hover:bg-slate-700">📋 Copy</button>
        </div>
        {msg && <p className="mt-2 rounded bg-slate-900/70 px-2 py-1 text-center text-[11px] text-emerald-200">{msg}</p>}
        <p className="mt-2 text-[10px] leading-relaxed text-slate-600">A legend (object codes + model catalog) plus every selected area's environment and object placements. Feed it to an LLM to design new levels.</p>
      </div>
    </div>
  );
};
