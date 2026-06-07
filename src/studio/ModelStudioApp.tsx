import { useEffect, useState } from 'react';
import { Download, Focus, Maximize2, PanelLeft, PanelRight, RotateCcw, Save, X } from 'lucide-react';
import { MODEL_ASSETS, MODEL_CATEGORY_ORDER, type Vec3 } from '../data/yokaiModelAssets';
import { resolveModelAsset, useModelStudioStore } from '../stores/modelStudioStore';
import { getModelCoverage } from '../data/modelUsage';
import { StudioViewport, type Draft, type GizmoMode } from './StudioViewport';

// Phase 87 — Blender-like full-window Model Studio at the `#/studio` route.

const ASSET_IDS = Object.keys(MODEL_ASSETS);
const COVERAGE = getModelCoverage();
const PI = Math.PI;
const prettyId = (id: string) => id.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const GROUPED = MODEL_CATEGORY_ORDER
  .map((cat) => ({ cat, ids: ASSET_IDS.filter((id) => MODEL_ASSETS[id].category === cat) }))
  .filter((g) => g.ids.length > 0);

function draftFor(assetId: string): Draft {
  const a = resolveModelAsset(assetId)!;
  return { scale: a.scale, position: [...a.position], rotation: [...a.rotation], clips: { ...a.clips } };
}

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

// Draggable vertical splitter. Uses pointer capture so dragging keeps working even
// when the cursor passes over the R3F canvas (which would otherwise swallow moves).
const ResizeHandle = ({ onDrag }: { onDrag: (dx: number) => void }) => {
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    let lastX = e.clientX;
    const move = (ev: PointerEvent) => { onDrag(ev.clientX - lastX); lastX = ev.clientX; };
    const up = () => {
      try { el.releasePointerCapture(e.pointerId); } catch { /* already released */ }
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      document.body.style.cursor = '';
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    document.body.style.cursor = 'col-resize';
  };
  return (
    <div
      onPointerDown={onPointerDown}
      title="Drag to resize"
      className="group flex w-2.5 shrink-0 cursor-col-resize items-center justify-center bg-slate-800 transition-colors hover:bg-violet-500"
    >
      <div className="h-10 w-0.5 rounded bg-slate-600 group-hover:bg-violet-200" />
    </div>
  );
};

const NumRow = ({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) => (
  <div className="flex items-center gap-2">
    <span className="w-5 text-xs font-semibold text-slate-400">{label}</span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} className="h-2 flex-1 accent-violet-500" />
    <input
      type="number" step={step} value={Number(value.toFixed(3))}
      onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
      className="w-20 rounded border border-slate-600 bg-slate-900 px-1.5 py-1 text-right text-xs tabular-nums text-slate-100 focus:border-violet-500 focus:outline-none"
    />
  </div>
);

export const ModelStudioApp = () => {
  const setTransform = useModelStudioStore((s) => s.setTransform);
  const setClip = useModelStudioStore((s) => s.setClip);
  const removeClip = useModelStudioStore((s) => s.removeClip);
  const resetOverride = useModelStudioStore((s) => s.resetOverride);
  const resetAll = useModelStudioStore((s) => s.resetAll);

  const [selectedId, setSelectedId] = useState(ASSET_IDS[0]);
  const [draft, setDraft] = useState<Draft>(() => draftFor(ASSET_IDS[0]));
  const [mode, setMode] = useState<GizmoMode>('translate');
  const [space, setSpace] = useState<'world' | 'local'>('world');
  const [showGrid, setShowGrid] = useState(true);
  const [browseClip, setBrowseClip] = useState(0);
  const [clipCount, setClipCount] = useState(0);
  const [newName, setNewName] = useState('');
  const [filter, setFilter] = useState('');
  const [frameNonce, setFrameNonce] = useState(0);
  const [showOutliner, setShowOutliner] = useState(true);
  // Accordion: only one category open at a time so the list never "spreads out".
  const [openCat, setOpenCat] = useState<string | null>(MODEL_ASSETS[ASSET_IDS[0]].category);
  const [modelSize, setModelSize] = useState(1); // raw model max-dimension (drives adaptive ranges)
  const [showInspector, setShowInspector] = useState(true);
  const [outlinerW, setOutlinerW] = useState(170);
  const [inspectorW, setInspectorW] = useState(280);

  // Re-init when switching models (adjust-state-during-render pattern).
  const [prevId, setPrevId] = useState(selectedId);
  if (selectedId !== prevId) {
    setPrevId(selectedId);
    setDraft(draftFor(selectedId));
    setBrowseClip(0);
    setNewName('');
  }

  const frame = () => setFrameNonce((n) => n + 1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      // Unity-style: W move, E rotate, R scale; F frames; Esc closes.
      const k = e.key.toLowerCase();
      if (k === 'w') setMode('translate');
      else if (k === 'e') setMode('rotate');
      else if (k === 'r') setMode('scale');
      else if (k === 'f') setFrameNonce((n) => n + 1);
      else if (e.key === 'Escape') window.close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const select = (id: string) => {
    setSelectedId(id);
    setOpenCat(MODEL_ASSETS[id].category);
  };
  const toggleCat = (c: string) => setOpenCat((cur) => (cur === c ? null : c));

  const patchDraft = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));
  const setPos = (i: number, v: number) => setDraft((d) => { const position = [...d.position] as Vec3; position[i] = v; return { ...d, position }; });
  const setRot = (i: number, v: number) => setDraft((d) => { const rotation = [...d.rotation] as Vec3; rotation[i] = v; return { ...d, rotation }; });
  const assignClip = (name: string, index: number) => { const t = name.trim(); if (!t) return; setDraft((d) => ({ ...d, clips: { ...d.clips, [t]: index } })); };
  const removeClipDraft = (name: string) => setDraft((d) => { const clips = { ...d.clips }; delete clips[name]; return { ...d, clips }; });

  const save = () => {
    setTransform(selectedId, { scale: draft.scale, position: draft.position, rotation: draft.rotation });
    Object.entries(draft.clips).forEach(([name, idx]) => setClip(selectedId, name, idx));
    Object.keys(MODEL_ASSETS[selectedId].clips).forEach((name) => { if (draft.clips[name] === undefined) removeClip(selectedId, name); });
  };
  const reset = () => { resetOverride(selectedId); setDraft(draftFor(selectedId)); setBrowseClip(0); frame(); };
  const resetAllOverrides = () => {
    if (!window.confirm('Reset ALL saved model tuning? Every model returns to its registry base (static scene models = 0.2× scale). Yokai are unaffected.')) return;
    resetAll();
    setDraft(draftFor(selectedId));
    setBrowseClip(0);
    frame();
  };

  const exportCode = () => {
    const overrides = useModelStudioStore.getState().overrides;
    const lines = Object.entries(overrides).map(([id, o]) => {
      const parts: string[] = [];
      if (o.scale !== undefined) parts.push(`scale: ${o.scale}`);
      if (o.position) parts.push(`position: [${o.position.join(', ')}]`);
      if (o.rotation) parts.push(`rotation: [${o.rotation.join(', ')}]`);
      if (o.clips) parts.push(`clips: ${JSON.stringify(o.clips)}`);
      return `  ${id}: { ${parts.join(', ')} },`;
    });
    const code = `export const MODEL_STUDIO_OVERRIDES = {\n${lines.join('\n')}\n};\n`;
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'model-studio-overrides.ts'; a.click();
    URL.revokeObjectURL(url);
    navigator.clipboard?.writeText(code).catch(() => {});
  };

  const clipEntries = Object.entries(draft.clips);
  const f = filter.trim().toLowerCase();
  // Adaptive ranges so grid/sliders fit the model regardless of its native scale.
  const dispSize = Math.max(modelSize * draft.scale, 0.001);
  const posR = clamp(dispSize * 4, 5, 300);
  const scaleToUnit = 1 / Math.max(modelSize, 0.001); // scale that makes the model ~1 unit
  const scaleMin = scaleToUnit * 0.02;
  const scaleMax = scaleToUnit * 6;
  const modeBtn = (m: GizmoMode, label: string) => (
    <button onClick={() => setMode(m)} className={`rounded px-3 py-1.5 text-sm font-semibold ${mode === m ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>{label}</button>
  );

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-slate-950 text-slate-200">
      {/* Top toolbar */}
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-slate-800 bg-slate-900 px-3 py-2">
        <button onClick={() => setShowOutliner((v) => !v)} title="Toggle model list" className="rounded p-1.5 text-slate-300 hover:bg-slate-800"><PanelLeft className="h-5 w-5" /></button>
        <span className="text-base font-black text-violet-200">🛠 Model Studio</span>
        <span className={`rounded px-2 py-0.5 text-[11px] font-semibold ${COVERAGE.unused.length === 0 ? 'bg-emerald-500/20 text-emerald-200' : 'bg-amber-500/20 text-amber-200'}`} title={COVERAGE.unused.join(', ')}>
          {COVERAGE.used}/{COVERAGE.total}{COVERAGE.unused.length ? '' : ' all used'}
        </span>
        <div className="ml-3 flex items-center gap-1">{modeBtn('translate', 'Move (W)')}{modeBtn('rotate', 'Rotate (E)')}{modeBtn('scale', 'Scale (R)')}</div>
        <button onClick={() => setSpace((s) => (s === 'world' ? 'local' : 'world'))} className="rounded bg-slate-800 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-700" title="Gizmo space">{space}</button>
        <button onClick={frame} className="flex items-center gap-1.5 rounded bg-slate-800 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-700" title="Frame selected (F)"><Focus className="h-4 w-4" /> Frame</button>
        <button onClick={() => setShowGrid((g) => !g)} className={`rounded px-3 py-1.5 text-sm ${showGrid ? 'bg-slate-700 text-slate-100' : 'bg-slate-800 text-slate-400'}`}>grid</button>
        <button onClick={() => setShowInspector((v) => !v)} title="Toggle inspector" className={`rounded p-1.5 ${showInspector ? 'text-slate-100 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-800'}`}><PanelRight className="h-5 w-5" /></button>
        <button onClick={() => { const both = showOutliner || showInspector; setShowOutliner(!both); setShowInspector(!both); }} title="Maximize viewport (hide side panels)" className="flex items-center gap-1.5 rounded bg-slate-800 px-3 py-1.5 text-sm text-slate-200 hover:bg-slate-700"><Maximize2 className="h-4 w-4" /> Max</button>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={save} className="flex items-center gap-1.5 rounded-md border border-violet-600/50 bg-violet-600/25 px-3 py-1.5 text-sm font-semibold text-violet-100 hover:bg-violet-600/35"><Save className="h-4 w-4" /> Save</button>
          <button onClick={reset} className="flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/60 px-3 py-1.5 text-sm hover:bg-slate-800"><RotateCcw className="h-4 w-4" /> Reset</button>
          <button onClick={resetAllOverrides} title="Clear ALL saved tuning → every model back to registry base (0.2× scene scale)" className="flex items-center gap-1.5 rounded-md border border-amber-700/50 bg-amber-700/15 px-3 py-1.5 text-sm text-amber-200 hover:bg-amber-700/25"><RotateCcw className="h-4 w-4" /> Reset All</button>
          <button onClick={exportCode} className="flex items-center gap-1.5 rounded-md border border-cyan-700/50 bg-cyan-700/15 px-3 py-1.5 text-sm text-cyan-200 hover:bg-cyan-700/25"><Download className="h-4 w-4" /> Export</button>
          <button onClick={() => window.close()} aria-label="Close" className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"><X className="h-5 w-5" /></button>
        </div>
      </div>

      {/* Body: each column scrolls independently; the list never overflows the column */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Outliner (collapsible + resizable) */}
        {showOutliner && (
          <div style={{ width: outlinerW }} className="flex shrink-0 flex-col overflow-hidden border-r border-slate-800">
            <div className="shrink-0 border-b border-slate-800 p-2">
              <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter models…" className="w-full rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-sm text-slate-200 placeholder:text-slate-500 focus:border-violet-500/60 focus:outline-none" />
            </div>
            <div className="studio-scroll min-h-0 flex-1 space-y-1 p-2">
              {GROUPED.map(({ cat, ids }) => {
                const shown = f ? ids.filter((id) => id.toLowerCase().includes(f)) : ids;
                if (shown.length === 0) return null;
                const open = f.length > 0 || openCat === cat;
                return (
                  <div key={cat}>
                    <button onClick={() => toggleCat(cat)} className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-[11px] font-bold uppercase tracking-wider hover:bg-slate-900 ${open ? 'bg-violet-900/40 text-violet-200' : 'bg-slate-900/70 text-violet-300'}`}>
                      <span>{open ? '▾' : '▸'} {cat}</span><span className="text-slate-500">{shown.length}</span>
                    </button>
                    {open && (
                      <div className="mt-1 space-y-0.5 pl-1">
                        {shown.map((id) => (
                          <button key={id} onClick={() => select(id)} className={`w-full truncate rounded px-2 py-1.5 text-left text-xs ${selectedId === id ? 'bg-violet-500/20 font-semibold text-violet-100 ring-1 ring-violet-400/60' : 'text-slate-300 hover:bg-slate-800'}`}>{prettyId(id)}</button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {showOutliner && <ResizeHandle onDrag={(dx) => setOutlinerW((w) => clamp(w + dx, 140, 520))} />}

        {/* Viewport */}
        <div className="relative min-h-0 min-w-0 flex-1 bg-slate-900">
          <StudioViewport assetId={selectedId} draft={draft} mode={mode} space={space} showGrid={showGrid} clipIndex={browseClip} frameKey={`${selectedId}-${frameNonce}`} modelSize={modelSize} onClipCount={setClipCount} onModelSize={setModelSize} onDraftChange={patchDraft} />
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded bg-black/65 px-3 py-1 text-[11px] text-slate-300">
            {prettyId(selectedId)} · {mode} · W move · E rotate · R scale · F frame · drag to orbit
          </div>
        </div>

        {/* Inspector (collapsible + resizable) */}
        {showInspector && <ResizeHandle onDrag={(dx) => setInspectorW((w) => clamp(w - dx, 220, 620))} />}
        <div style={{ width: inspectorW }} className={`studio-scroll shrink-0 space-y-4 border-l border-slate-800 p-4 ${showInspector ? '' : 'hidden'}`}>
          <div className="text-sm font-bold text-violet-100">{prettyId(selectedId)} <span className="ml-1 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">{MODEL_ASSETS[selectedId].category}</span></div>

          <section className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Position</div>
            <NumRow label="X" value={draft.position[0]} min={-posR} max={posR} step={posR / 400} onChange={(v) => setPos(0, v)} />
            <NumRow label="Y" value={draft.position[1]} min={-posR} max={posR} step={posR / 400} onChange={(v) => setPos(1, v)} />
            <NumRow label="Z" value={draft.position[2]} min={-posR} max={posR} step={posR / 400} onChange={(v) => setPos(2, v)} />
          </section>
          <section className="space-y-2 border-t border-slate-800 pt-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Rotation (°)</div>
            <NumRow label="X" value={(draft.rotation[0] * 180) / PI} min={-180} max={180} step={1} onChange={(v) => setRot(0, (v * PI) / 180)} />
            <NumRow label="Y" value={(draft.rotation[1] * 180) / PI} min={-180} max={180} step={1} onChange={(v) => setRot(1, (v * PI) / 180)} />
            <NumRow label="Z" value={(draft.rotation[2] * 180) / PI} min={-180} max={180} step={1} onChange={(v) => setRot(2, (v * PI) / 180)} />
          </section>
          <section className="space-y-2 border-t border-slate-800 pt-3">
            <div className="flex items-center justify-between">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Scale (uniform)</div>
              <span className="text-[10px] text-slate-500">≈ {dispSize.toFixed(2)}u tall</span>
            </div>
            <NumRow label="" value={draft.scale} min={scaleMin} max={scaleMax} step={(scaleMax - scaleMin) / 400} onChange={(v) => patchDraft({ scale: v })} />
            {/* Presets are relative to "fit ~1 unit" so they work for tiny & huge models alike. */}
            <div className="flex gap-1">
              {[0.5, 1, 2, 3, 5, 8].map((s) => (
                <button key={s} onClick={() => patchDraft({ scale: scaleToUnit * s })} className="flex-1 rounded bg-slate-800 px-1 py-1 text-[11px] text-slate-300 hover:bg-slate-700">{s}×</button>
              ))}
            </div>
          </section>

          <section className="space-y-2 border-t border-slate-800 pt-3">
            <div className="flex items-center justify-between">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Animation Clip</div>
              <div className="flex items-center gap-1">
                <button onClick={() => setBrowseClip((i) => (clipCount ? (i - 1 + clipCount) % clipCount : 0))} className="rounded border border-slate-700 bg-slate-800/60 px-2 py-0.5 text-sm hover:bg-slate-800">◀</button>
                <span className="w-12 text-center text-sm tabular-nums">#{browseClip}</span>
                <button onClick={() => setBrowseClip((i) => (clipCount ? (i + 1) % clipCount : 0))} className="rounded border border-slate-700 bg-slate-800/60 px-2 py-0.5 text-sm hover:bg-slate-800">▶</button>
              </div>
            </div>
            {clipEntries.length === 0 && <p className="text-[11px] text-slate-600">No animations (static scene model).</p>}
            {clipEntries.map(([name, idx]) => (
              <div key={name} className={`flex items-center gap-2 rounded-md border px-2 py-1.5 ${browseClip === idx ? 'border-violet-400/70 bg-violet-500/15' : 'border-slate-800 bg-slate-900/60'}`}>
                <button onClick={() => setBrowseClip(idx)} className="flex-1 truncate text-left text-sm hover:text-violet-200">{browseClip === idx ? '▸ ' : ''}{name}</button>
                <span className="w-8 text-center text-xs tabular-nums text-violet-300">#{idx}</span>
                <button onClick={() => assignClip(name, browseClip)} className="rounded border border-violet-600/50 bg-violet-600/15 px-1.5 text-[10px] text-violet-200 hover:bg-violet-600/25">= #{browseClip}</button>
                <button onClick={() => removeClipDraft(name)} className="rounded px-1 text-slate-500 hover:text-red-300">✕</button>
              </div>
            ))}
            <div className="flex items-center gap-1.5 pt-1">
              <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="name (idle / walk / attack)" className="min-w-0 flex-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200 placeholder:text-slate-500 focus:border-violet-500/60 focus:outline-none" />
              <button onClick={() => { assignClip(newName, browseClip); setNewName(''); }} disabled={!newName.trim()} className="rounded-md border border-violet-600/50 bg-violet-600/20 px-2 py-1 text-xs font-semibold text-violet-100 hover:bg-violet-600/30 disabled:opacity-40">+ #{browseClip}</button>
            </div>
          </section>

          <p className="text-[10px] leading-relaxed text-slate-600">Saved tuning persists to localStorage and applies live in the game window. W/E/R = move/rotate/scale · F frames · Esc closes.</p>
        </div>
      </div>
    </div>
  );
};
