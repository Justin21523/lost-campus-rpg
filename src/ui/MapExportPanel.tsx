import { useMemo, useRef, useState } from 'react';
import { listExportableAreas, buildMapExport, applyMapImport, editorObjectCountsForArea, buildModelCatalog } from '../game/export/mapExport';
import { usePlayerStore } from '../stores/playerStore';
import { useSceneEditStore } from '../stores/sceneEditStore';
import { useEditorYokaiStore } from '../stores/editorYokaiStore';
import { SEED_AREAS } from '../data/areas';
import { supportsDataFolder, writeFileToFolder, readFileFromFolder } from '../game/editor/dataFolder';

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
  const [staged, setStaged] = useState<{ parsed: unknown; areas: string[]; objects: number } | null>(null);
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
  // Save/load the map JSON into the shared data folder (File System Access).
  const saveToFolder = async () => {
    const json = doExport(); if (!json) return;
    try { await writeFileToFolder('lost-yokai-map.json', json); flash('💾 Map saved to the data folder (lost-yokai-map.json).'); }
    catch (e) { flash(`❌ ${e instanceof Error ? e.message : String(e)}`); }
  };
  const loadFromFolder = async () => {
    try { const text = await readFileFromFolder('lost-yokai-map.json'); if (!text) { setImportMsg('No lost-yokai-map.json in the data folder.'); return; } stageFile(text); }
    catch (e) { setImportMsg(`❌ ${e instanceof Error ? e.message : String(e)}`); }
  };
  const downloadCatalog = () => {
    const json = JSON.stringify(buildModelCatalog(), null, 2);
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lost-yokai-models-catalog.json';
    a.click();
    URL.revokeObjectURL(url);
    flash('Catalog downloaded — give it to ChatGPT.');
  };

  // Step 1 — load a file and STAGE it (parse + summarise). Nothing is applied yet.
  const stageFile = (text: string) => {
    let parsed: unknown;
    try { parsed = JSON.parse(text); } catch { setStaged(null); setImportMsg('❌ Invalid JSON.'); return; }
    const f = parsed as { kind?: unknown; areas?: unknown };
    if (!f || f.kind !== 'lost-yokai-map-export' || !Array.isArray(f.areas)) {
      setStaged(null); setImportMsg('❌ Not a map-export JSON (wrong "kind").'); return;
    }
    const areaIds = f.areas.map((a) => (a as { id?: string })?.id).filter(Boolean) as string[];
    const objCount = f.areas.reduce((n: number, a) => n + (Array.isArray((a as { objects?: unknown[] })?.objects) ? (a as { objects: unknown[] }).objects.length : 0), 0);
    setStaged({ parsed, areas: areaIds, objects: objCount });
    setImportMsg(`📦 Loaded ${areaIds.length} area(s), ${objCount} object(s). Press “Apply import” to replace the map.`);
  };

  // Step 2 — APPLY the staged file: write the editor layers + (replace) wipe + jump to the area.
  const applyStaged = () => {
    if (!staged) { setImportMsg('Load a map JSON first.'); return; }
    let r: ReturnType<typeof applyMapImport>;
    try { r = applyMapImport(staged.parsed); } catch (e) { setImportMsg(`❌ Import error: ${(e as Error).message}`); return; }
    console.info('[MapImport] result:', r);
    if (r.error) { setImportMsg(`❌ ${r.error}`); return; }
    const created = Object.entries(r.counts).map(([t, n]) => `${n} ${t}`).join(', ') || 'nothing';
    const skipped = r.skipped.length ? ` · skipped ${r.skipped.length} (${[...new Set(r.skipped.map((s) => s.type))].join('/')})` : '';
    if (!r.ok || r.appliedAreas.length === 0) { setImportMsg(`Nothing imported${skipped}.`); return; }
    if (replaceOnImport) r.appliedAreas.forEach((a) => setAreaFullCleared(a, true));
    const player = usePlayerStore.getState();
    const target = r.appliedAreas[0];
    const wasHere = r.appliedAreas.includes(player.currentAreaId);
    if (!wasHere) {
      const area = SEED_AREAS.find((a) => a.id === target);
      player.travelToArea(target, area?.spawnPoint ?? { x: 0, y: 1, z: 0 });
    }
    const c = editorObjectCountsForArea(target);
    const where = wasHere ? 'current area' : (SEED_AREAS.find((a) => a.id === target)?.name ?? target);
    setImportMsg(`✅ Applied ${created} → ${where}; area now holds ${c.yokai} yokai / ${c.npc} npc / ${c.trigger} trigger / ${c.scene} scene (editor)${skipped}.`);
    setStaged(null);
  };

  const onPickFile = (f?: File | null) => {
    if (!f) return;
    f.text().then(stageFile).catch(() => setImportMsg('❌ Failed to read file.'));
  };

  // Remove every editor-placed yokai spawn rule in the current area (your own placements held in the
  // browser). Seed yokai are removed in the source data; this clears the leftover editor ones.
  const clearAreaYokai = () => {
    const ey = useEditorYokaiStore.getState();
    const inArea = ey.rules.filter((r) => r.zoneId === currentAreaId);
    inArea.forEach((r) => ey.removeRule(r.id));
    const se = useSceneEditStore.getState();
    const leftoverYokai = se.addedYokai.filter((y) => y.areaId === currentAreaId);
    if (leftoverYokai.length) useSceneEditStore.setState({ addedYokai: se.addedYokai.filter((y) => y.areaId !== currentAreaId) });
    flash(`Cleared ${inArea.length + leftoverYokai.length} editor yokai in this area.`);
  };

  return (
    <div className="pointer-events-auto absolute right-3 top-16 z-[80] flex max-h-[82vh] w-72 flex-col overflow-y-auto rounded-2xl border border-cyan-700/50 bg-slate-950/97 text-slate-200 shadow-2xl">
      <div className="flex items-center gap-2 border-b border-slate-800 px-3 py-2">
        <span className="flex-1 text-sm font-bold text-cyan-100">🗺 Map Data Export</span>
        <button onClick={onClose} aria-label="Close" className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white">✕</button>
      </div>

      <div className="flex items-center gap-2 px-3 py-1.5 text-[11px]">
        <button onClick={() => setSelected(new Set(areas.map((a) => a.id)))} className="rounded bg-slate-800 px-2 py-0.5 hover:bg-slate-700">Select all</button>
        <button onClick={() => setSelected(new Set())} className="rounded bg-slate-800 px-2 py-0.5 hover:bg-slate-700">None</button>
        <span className="ml-auto text-slate-500">{selected.size}/{areas.length}</span>
      </div>

      <div className="max-h-[22vh] shrink-0 overflow-y-auto px-2 pb-2">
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
        {supportsDataFolder() && (
          <button onClick={saveToFolder} className="mt-2 w-full rounded-md border border-emerald-700/50 bg-emerald-700/20 px-3 py-1.5 text-sm font-semibold text-emerald-100 hover:bg-emerald-700/30">💾 Save map to data folder</button>
        )}
        <button onClick={downloadCatalog} className="mt-2 w-full rounded-md border border-amber-600/50 bg-amber-600/20 px-3 py-1.5 text-sm font-semibold text-amber-100 hover:bg-amber-600/30">📋 Export model catalog (for ChatGPT)</button>
        {msg && <p className="mt-2 rounded bg-slate-900/70 px-2 py-1 text-center text-[11px] text-emerald-200">{msg}</p>}
        <p className="mt-2 text-[10px] leading-relaxed text-slate-600">Catalog = every usable model id (characters + scenery), placeable yokai, areas, object types, and the exact output schema. Give it to ChatGPT and ask it to design a map; import the JSON it returns above.</p>
      </div>

      <div className="border-t border-slate-800 px-3 py-2">
        <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">Import map JSON</p>
        <label className="mb-2 flex items-center gap-2 text-[11px] text-slate-300">
          <input type="checkbox" checked={replaceOnImport} onChange={(e) => setReplaceOnImport(e.target.checked)} className="accent-cyan-500" />
          Replace mode — wipe the area's original content first
        </label>
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { onPickFile(e.target.files?.[0]); e.target.value = ''; }} />
        <div className="flex gap-2">
          <button onClick={() => fileRef.current?.click()} className="flex-1 rounded-md border border-slate-600 bg-slate-800/70 px-3 py-1.5 text-sm font-semibold text-slate-100 hover:bg-slate-700">📂 1. Load file</button>
          {supportsDataFolder() && <button onClick={loadFromFolder} className="rounded-md border border-cyan-700/50 bg-cyan-700/20 px-3 py-1.5 text-sm font-semibold text-cyan-100 hover:bg-cyan-700/30" title="Load lost-yokai-map.json from the data folder">📁 Folder</button>}
          <button
            onClick={applyStaged}
            disabled={!staged}
            className={`flex-1 rounded-md border px-3 py-1.5 text-sm font-bold ${staged ? 'border-emerald-500 bg-emerald-600/40 text-emerald-50 hover:bg-emerald-600/55 animate-pulse' : 'cursor-not-allowed border-slate-700 bg-slate-800/40 text-slate-500'}`}
          >✅ 2. Apply import</button>
        </div>
        {importMsg && <p className="mt-2 rounded bg-slate-900/80 px-2 py-1 text-center text-[11px] text-emerald-200">{importMsg}</p>}
        <p className="mt-2 text-[10px] leading-relaxed text-slate-600">Two steps: <b>Load</b> a map JSON (it shows what's inside), then <b>Apply import</b> to write it into the world. With Replace mode on, the area's original objects are hidden so the imported map fully overrides them. Reversible.</p>

        <div className="mt-3 border-t border-slate-800 pt-2">
          <p className="mb-1 text-[11px] text-slate-400">Current area: <span className="text-slate-200">{currentAreaId}</span></p>
          <button
            onClick={() => setAreaFullCleared(currentAreaId, !currentWiped)}
            className={`w-full rounded-md border px-3 py-1.5 text-sm font-semibold ${currentWiped ? 'border-amber-600/60 bg-amber-600/20 text-amber-100 hover:bg-amber-600/30' : 'border-red-700/50 bg-red-700/20 text-red-100 hover:bg-red-700/30'}`}
          >{currentWiped ? '↩ Restore original content' : '🧹 Wipe this area (delete all objects)'}</button>
          <p className="mt-1 text-[10px] leading-relaxed text-slate-600">Hides every original object in this area (NPCs, yokai, buildings, decorations…), keeping the floor + your own placed/imported objects. Reversible at any time.</p>
          <button
            onClick={clearAreaYokai}
            className="mt-2 w-full rounded-md border border-fuchsia-700/50 bg-fuchsia-700/20 px-3 py-1.5 text-sm font-semibold text-fuchsia-100 hover:bg-fuchsia-700/30"
          >👾 Clear all yokai in this area</button>
          <p className="mt-1 text-[10px] leading-relaxed text-slate-600">Removes your editor-placed yokai spawns in this area (the player is unaffected). Seed yokai for the starting courtyard are already removed in the data. Place new ones via the Yokai Spawn editor.</p>
        </div>
      </div>
    </div>
  );
};
