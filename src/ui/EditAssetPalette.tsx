import { useMemo, useState } from 'react';
import { MODEL_ASSETS, MODEL_CATEGORY_ORDER, type ModelCategory } from '../data/yokaiModelAssets';
import { YOKAI_DEFINITIONS } from '../data/yokaiDefinitions';
import { useSceneEditStore } from '../stores/sceneEditStore';
import { useEditorYokaiStore } from '../stores/editorYokaiStore';
import { usePlayerStore } from '../stores/playerStore';
import { ensureFunctionalYokaiForModel } from '../game/editor/createCustomYokai';

// Phase 90 — Edit Mode asset palette. Browse every model in the catalog (grouped by
// category, searchable), pick a quantity, and click to spawn that many copies at the
// camera focus point. New copies are full editable set-pieces (move/scale/delete/dup).
// Placed yokai are configured in the center-top PlacedYokaiPanel.

const prettyId = (id: string) => id.replace(/_/g, ' ');

export const EditAssetPalette = () => {
  const addModel = useSceneEditStore((s) => s.addModel);
  const addYokaiSpawn = useEditorYokaiStore((s) => s.addRule); // Phase 89: place a spawn rule
  const paletteScale = useSceneEditStore((s) => s.paletteScale);
  const setPaletteScale = useSceneEditStore((s) => s.setPaletteScale);
  const areaId = usePlayerStore((s) => s.currentAreaId);
  const [filter, setFilter] = useState('');
  const [qty, setQty] = useState(1);
  const [openCat, setOpenCat] = useState<ModelCategory | null>('scenes');
  const [openYokai, setOpenYokai] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const grouped = useMemo(() => {
    const f = filter.trim().toLowerCase();
    const g: Partial<Record<ModelCategory, string[]>> = {};
    for (const a of Object.values(MODEL_ASSETS)) {
      if (f && !a.id.toLowerCase().includes(f)) continue;
      (g[a.category] ??= []).push(a.id);
    }
    return g;
  }, [filter]);

  const yokaiList = useMemo(() => {
    const f = filter.trim().toLowerCase();
    return YOKAI_DEFINITIONS.filter((y) => !f || y.id.toLowerCase().includes(f) || (y.commonEnglishName ?? '').toLowerCase().includes(f));
  }, [filter]);

  return (
    <div
      style={{ transform: `translateY(-50%) scale(${paletteScale})`, transformOrigin: 'left center' }}
      className="pointer-events-auto absolute left-3 top-1/2 z-[70] flex max-h-[85vh] w-64 flex-col rounded-xl border border-violet-700/50 bg-slate-950/95 p-3 text-slate-200 shadow-2xl backdrop-blur-sm"
    >
      <div className="mb-2 flex items-center justify-between gap-1">
        <span className="text-sm font-bold text-violet-100">➕ Add Model</span>
        <div className="flex items-center gap-0.5">
          <button onClick={() => setPaletteScale(paletteScale - 0.1)} title="Smaller" className="rounded px-1 text-xs text-slate-400 hover:bg-slate-800">−</button>
          <span className="w-7 text-center text-[10px] text-slate-500">{Math.round(paletteScale * 100)}%</span>
          <button onClick={() => setPaletteScale(paletteScale + 0.1)} title="Bigger" className="rounded px-1 text-xs text-slate-400 hover:bg-slate-800">+</button>
          <button onClick={() => setCollapsed((c) => !c)} title="Collapse / expand" className="rounded px-1 text-xs text-slate-400 hover:bg-slate-800">{collapsed ? '▸' : '▾'}</button>
        </div>
      </div>
      {collapsed ? null : (
      <>
      <input
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="search models…"
        className="mb-2 w-full rounded bg-slate-800 px-2 py-1 text-xs text-slate-100"
      />
      <div className="mb-2 flex items-center gap-2 text-xs">
        <span className="text-slate-400">Qty</span>
        <input
          type="number" min={1} max={50} value={qty}
          onChange={(e) => setQty(Math.max(1, Math.min(50, parseInt(e.target.value, 10) || 1)))}
          className="w-16 rounded bg-slate-800 px-1.5 py-0.5 text-right text-slate-100"
        />
        <span className="text-[10px] text-slate-500">click a model → +{qty}</span>
      </div>
      <div className="studio-scroll min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
        {/* Functional yokai — placed as real observe/codex or battle entities. */}
        <div>
          <button
            onClick={() => setOpenYokai((o) => !o)}
            className="flex w-full items-center justify-between rounded bg-fuchsia-900/40 px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-fuchsia-200 hover:bg-fuchsia-900/60"
          >
            <span>⚔ Yokai (functional)</span><span className="text-fuchsia-400/70">{yokaiList.length}</span>
          </button>
          {(openYokai || !!filter) && (
            <div className="mt-0.5 space-y-0.5 pl-1">
              <p className="px-1 py-0.5 text-[10px] leading-snug text-fuchsia-300/70">點一隻放置 → 到 ⚙ Hub →「🎯 Yokai Spawn」分頁個別設定 行為(觀察/互動/戰鬥/Boss)、等級、動畫、出現條件。</p>
              {yokaiList.map((y) => (
                <button
                  key={y.id}
                  onClick={() => addYokaiSpawn(areaId, y.id)}
                  className="block w-full truncate rounded px-2 py-1 text-left text-xs text-slate-300 hover:bg-fuchsia-500/20 hover:text-fuchsia-100"
                  title={`Place ${y.commonEnglishName ?? y.id} — 在 🎯 Yokai Spawn 分頁設定行為/等級/動畫/條件`}
                >
                  {y.commonEnglishName ?? y.id}
                </button>
              ))}
            </div>
          )}
        </div>
        {MODEL_CATEGORY_ORDER.map((cat) => {
          const ids = grouped[cat];
          if (!ids || ids.length === 0) return null;
          const open = openCat === cat || !!filter;
          return (
            <div key={cat}>
              <button
                onClick={() => setOpenCat(open && !filter ? null : cat)}
                className="flex w-full items-center justify-between rounded bg-slate-900/70 px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-violet-300 hover:bg-slate-900"
              >
                <span>{cat}</span><span className="text-slate-500">{ids.length}</span>
              </button>
              {open && (
                <div className="mt-0.5 space-y-0.5 pl-1">
                  {cat === 'yokai' && <p className="px-1 py-0.5 text-[10px] leading-snug text-fuchsia-300/70">這些是會動的妖怪模型 → 點一隻會放成「功能妖怪」(可在 🎯 Yokai Spawn 分頁個別設定行為/等級/動畫/條件,並互動對戰)。</p>}
                  {ids.map((id) => (
                    <button
                      key={id}
                      onClick={() => { if (cat === 'yokai') addYokaiSpawn(areaId, ensureFunctionalYokaiForModel(id, prettyId(id))); else addModel(areaId, id, qty); }}
                      className="block w-full truncate rounded px-2 py-1 text-left text-xs text-slate-300 hover:bg-violet-500/20 hover:text-violet-100"
                      title={cat === 'yokai' ? `放置功能妖怪(模型 ${id})` : `Add ${qty}× ${id}`}
                    >
                      {prettyId(id)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      </>
      )}
    </div>
  );
};
