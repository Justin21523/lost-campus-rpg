import { useMemo, useRef, useState } from 'react';
import { listExportableAreas, buildMapExport, applyMapImport, editorObjectCountsForArea } from '../game/export/mapExport';
import { usePlayerStore } from '../stores/playerStore';
import { useSceneEditStore } from '../stores/sceneEditStore';
import { SEED_AREAS } from '../data/areas';

// Phase 104/105 — right-side panel: pick areas, then export a self-describing map JSON (legend +
// model catalog + per-area object placements) for feeding to an AI to design levels; and import
// an edited map JSON back into the reversible editor layers (npc / yokai / trigger / scene model).

export const MapExportPanel = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const areas = useMemo(() => listExportableAreas(), []);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [includeEdits, setIncludeEdits] = useState(true);
  const [replaceOnImport, setReplaceOnImport] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const currentAreaId = usePlayerStore((s) => s.currentAreaId);
  const setAreaFullCleared = useSceneEditStore((s) => s.setAreaFullCleared);
  const currentWiped = useSceneEditStore((s) => !!s.fullClearedAreas[currentAreaId]);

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

  const runImport = (text: string) => {
    let parsed: unknown;
    try { parsed = JSON.parse(text); } catch { setImportMsg('❌ Invalid JSON.'); return; }
    let r: ReturnType<typeof applyMapImport>;
    try { r = applyMapImport(parsed); } catch (e) { setImportMsg(`❌ Import error: ${(e as Error).message}`); return; }
    // Surface the full result to the console so it's easy to verify what was applied/skipped.
    console.info('[MapImport] result:', r);
    if (r.error) { setImportMsg(`❌ ${r.error}`); return; }
    const created = Object.entries(r.counts).map(([t, n]) => `${n} ${t}`).join(', ') || 'nothing';
    const skipped = r.skipped.length ? ` · skipped ${r.skipped.length} (${[...new Set(r.skipped.map((s) => s.type))].join('/')})` : '';
    if (!r.ok || r.appliedAreas.length === 0) { setImportMsg(`Nothing imported${skipped}. Is this a map-export JSON?`); return; }
    // Replace mode: wipe each target area's authored seed content so the imported map fully
    // overrides it (the editor/imported objects are always kept).
    if (replaceOnImport) r.appliedAreas.forEach((a) => setAreaFullCleared(a, true));
    // The world only renders the player's CURRENT area, so jump to an applied area if needed —
    // that's what makes the import "immediately update the map".
    const player = usePlayerStore.getState();
    const target = r.appliedAreas[0];
    if (!r.appliedAreas.includes(player.currentAreaId)) {
      const area = SEED_AREAS.find((a) => a.id === target);
      const sp = area?.spawnPoint ?? { x: 0, y: 1, z: 0 };
      player.travelToArea(target, sp);
    }
    // Live editor-layer totals for the area prove the data landed even if the 3D view is down.
    const c = editorObjectCountsForArea(target);
    const now = `area now holds ${c.yokai} yokai / ${c.npc} npc / ${c.trigger} trigger / ${c.scene} scene (editor)`;
    const where = r.appliedAreas.includes(player.currentAreaId) ? 'current area' : (SEED_AREAS.find((a) => a.id === target)?.name ?? target);
    setImportMsg(`✅ Imported ${created} → ${where}; ${now}${skipped}.`);
  };
  const onPickFile = (f?: File | null) => {
    if (!f) return;
    f.text().then(runImport).catch(() => flash('❌ Failed to read file.'));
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

      <div className="border-t border-slate-800 px-3 py-2">
        <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">Import map JSON</p>
        <label className="mb-2 flex items-center gap-2 text-[11px] text-slate-300">
          <input type="checkbox" checked={replaceOnImport} onChange={(e) => setReplaceOnImport(e.target.checked)} className="accent-cyan-500" />
          Replace mode — wipe the area's original content first
        </label>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { onPickFile(e.target.files?.[0]); e.target.value = ''; }} />
        <button onClick={() => fileRef.current?.click()} className="w-full rounded-md border border-emerald-700/50 bg-emerald-700/20 px-3 py-1.5 text-sm font-semibold text-emerald-100 hover:bg-emerald-700/30">📂 Load map JSON</button>
        {importMsg && <p className="mt-2 rounded bg-slate-900/80 px-2 py-1 text-center text-[11px] text-emerald-200">{importMsg}</p>}
        <p className="mt-2 text-[10px] leading-relaxed text-slate-600">Applies importable objects (npc / yokai / spawnYokai / trigger / decoration) to the editable layer of each existing area. With Replace mode on, the area's original (seed) objects are hidden so the imported map fully overrides them. Reversible.</p>

        <div className="mt-3 border-t border-slate-800 pt-2">
          <p className="mb-1 text-[11px] text-slate-400">Current area: <span className="text-slate-200">{currentAreaId}</span></p>
          <button
            onClick={() => setAreaFullCleared(currentAreaId, !currentWiped)}
            className={`w-full rounded-md border px-3 py-1.5 text-sm font-semibold ${currentWiped ? 'border-amber-600/60 bg-amber-600/20 text-amber-100 hover:bg-amber-600/30' : 'border-red-700/50 bg-red-700/20 text-red-100 hover:bg-red-700/30'}`}
          >{currentWiped ? '↩ Restore original content' : '🧹 Wipe this area (delete all objects)'}</button>
          <p className="mt-1 text-[10px] leading-relaxed text-slate-600">Hides every original object in this area (NPCs, yokai, buildings, decorations…), keeping the floor + your own placed/imported objects. Reversible at any time.</p>
        </div>
      </div>
    </div>
  );
};
