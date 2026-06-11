import { usePlayerStore } from '../../stores/playerStore';
import { useEditorPathStore } from '../../stores/editorPathStore';
import { useEditorPathFollowerStore } from '../../stores/editorPathFollowerStore';
import { useWorldSelectStore } from '../../stores/worldSelectStore';
import { ModelPicker } from './ModelPicker';
import { PATH_FOLLOWER_KINDS, type PathFollowerKind } from '../../types/pathFollower';
import { type PathCurveType, type PathDirectionMode } from '../../types/path';

// Paths editor — authors curve-based guided paths + the NPC/vehicle followers that ride them. "+ Add Path"
// drops two draggable nodes in the current area (auto-selected in 3D). Each node is a DataBackedPlacement gizmo
// (PathDebugLayer); dragging it writes back here live. Followers (play mode) drive the chosen path.
const CURVE_TYPES: PathCurveType[] = ['catmullRom', 'bezier', 'linear'];
const DIRECTION_MODES: PathDirectionMode[] = ['oneWay', 'twoWay'];

const inputCls = 'w-full rounded bg-slate-800 px-2 py-1 text-xs text-slate-100 outline-none focus:bg-slate-700';
const lblCls = 'flex flex-col gap-0.5 text-[10px] text-slate-400';

export const PathsEditorTab = () => {
  const areaId = usePlayerStore((s) => s.currentAreaId);
  const paths = useEditorPathStore((s) => s.paths);
  const { addPath, removePath, updatePath, addNode, removeNode } = useEditorPathStore.getState();
  const here = paths.filter((p) => p.areaId === areaId);
  const elsewhere = paths.length - here.length;

  return (
    <div className="space-y-3 text-xs text-slate-200">
      <div className="flex items-center gap-2">
        <span className="flex-1 font-semibold text-violet-200">🛤 Paths · area <code className="text-slate-400">{areaId}</code></span>
        <button onClick={() => addPath(areaId)} className="rounded bg-violet-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-violet-500">+ Add Path</button>
      </div>
      <p className="text-[10px] leading-relaxed text-slate-500">
        Each path draws a curve with a numbered, draggable handle per node in Edit Mode. Drag a handle in the 3D
        view (or 🎯 below to select it) — the curve follows live. {elsewhere > 0 && `${elsewhere} path(s) in other areas (switch area to edit).`}
      </p>

      {here.length === 0 && <p className="rounded border border-slate-700 bg-slate-900/60 px-2 py-3 text-center text-slate-500">No paths in this area yet. Click “+ Add Path”.</p>}

      {here.map((p) => (
        <div key={p.id} className="rounded-lg border border-slate-700 bg-slate-900/60 p-2">
          <div className="mb-2 flex items-center gap-2">
            <input value={p.name} onChange={(e) => updatePath(p.id, { name: e.target.value })} className={`${inputCls} flex-1 font-semibold`} />
            <button onClick={() => { if (confirm(`Delete path “${p.name}”?`)) removePath(p.id); }} className="rounded bg-rose-700/70 px-2 py-1 text-[10px] text-white hover:bg-rose-600">Delete</button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className={lblCls}>Curve type
              <select value={p.curveType} onChange={(e) => updatePath(p.id, { curveType: e.target.value as PathCurveType })} className={inputCls}>
                {CURVE_TYPES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className={lblCls}>Direction
              <select value={p.directionMode} onChange={(e) => updatePath(p.id, { directionMode: e.target.value as PathDirectionMode })} className={inputCls}>
                {DIRECTION_MODES.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>
            <label className={lblCls}>Default speed
              <input type="number" value={p.defaultSpeed} onChange={(e) => updatePath(p.id, { defaultSpeed: parseFloat(e.target.value) || 0 })} className={inputCls} />
            </label>
            <label className={lblCls}>Lane width
              <input type="number" value={p.laneWidth} onChange={(e) => updatePath(p.id, { laneWidth: parseFloat(e.target.value) || 0 })} className={inputCls} />
            </label>
          </div>
          <label className="mt-2 flex items-center gap-2 text-[11px] text-slate-300">
            <input type="checkbox" checked={p.closed} onChange={(e) => updatePath(p.id, { closed: e.target.checked })} className="accent-violet-500" /> Closed loop
          </label>

          {/* Optional GLB models tiled along the curve (PathModelLayer renders them in both modes). */}
          <details className="mt-2">
            <summary className="cursor-pointer text-[10px] text-slate-400">Surface / decor models (optional)</summary>
            <div className="mt-1 space-y-2">
              <label className={lblCls}>Surface model
                <ModelPicker value={p.surfaceModelAssetId} onChange={(v) => updatePath(p.id, { surfaceModelAssetId: v })} />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className={lblCls}>Surface spacing
                  <input type="number" value={p.surfaceSpacing ?? 6} onChange={(e) => updatePath(p.id, { surfaceSpacing: parseFloat(e.target.value) || 0 })} className={inputCls} />
                </label>
                <label className={lblCls}>Surface size
                  <input type="number" value={p.surfaceScale ?? 4} onChange={(e) => updatePath(p.id, { surfaceScale: parseFloat(e.target.value) || 0 })} className={inputCls} />
                </label>
              </div>
              <label className={lblCls}>Decor model
                <ModelPicker value={p.decorModelAssetId} onChange={(v) => updatePath(p.id, { decorModelAssetId: v })} />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className={lblCls}>Decor spacing
                  <input type="number" value={p.decorSpacing ?? 12} onChange={(e) => updatePath(p.id, { decorSpacing: parseFloat(e.target.value) || 0 })} className={inputCls} />
                </label>
                <label className={lblCls}>Decor side offset
                  <input type="number" value={p.decorOffset ?? 4} onChange={(e) => updatePath(p.id, { decorOffset: parseFloat(e.target.value) || 0 })} className={inputCls} />
                </label>
              </div>
            </div>
          </details>

          <div className="mt-2 border-t border-slate-700/60 pt-2">
            <div className="mb-1 flex items-center gap-2">
              <span className="flex-1 text-[10px] font-semibold text-slate-400">Nodes ({p.nodes?.length ?? 0})</span>
              <button onClick={() => addNode(p.id)} className="rounded bg-slate-700 px-2 py-0.5 text-[10px] text-slate-100 hover:bg-slate-600">+ Add Node</button>
            </div>
            <div className="space-y-1">
              {(p.nodes ?? []).map((n, i) => {
                const tag = p.entryNodeIds.includes(n.id) ? 'entry' : p.exitNodeIds.includes(n.id) ? 'exit' : '';
                return (
                  <div key={n.id} className="flex items-center gap-2 rounded bg-slate-800/70 px-2 py-1">
                    <button onClick={() => useWorldSelectStore.getState().select(`${p.id}#node#${n.id}`)} title="Select this node's gizmo in the 3D view" className="rounded px-1 text-[11px] text-violet-300 hover:bg-slate-700">🎯</button>
                    <span className="w-5 text-center text-[10px] text-slate-400">{i + 1}</span>
                    <span className="flex-1 font-mono text-[10px] text-slate-300">{n.position.map((v) => v.toFixed(1)).join(', ')}</span>
                    {tag && <span className="text-[9px] text-slate-500">{tag}</span>}
                    <button onClick={() => removeNode(p.id, n.id)} className="rounded px-1 text-[10px] text-rose-300 hover:bg-slate-700">✕</button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ))}

      <FollowersSection areaId={areaId} pathOptions={here.map((p) => ({ id: p.id, name: p.name }))} />
    </div>
  );
};

// NPCs / vehicles that drive a Phase-1 path (play mode). Edit Mode shows a static preview at the path start.
const FollowersSection = ({ areaId, pathOptions }: { areaId: string; pathOptions: { id: string; name: string }[] }) => {
  const followers = useEditorPathFollowerStore((s) => s.followers).filter((f) => f.areaId === areaId);
  const { addFollower, updateFollower, removeFollower } = useEditorPathFollowerStore.getState();
  return (
    <div className="border-t border-slate-700/60 pt-3">
      <div className="mb-1 flex items-center gap-2">
        <span className="flex-1 font-semibold text-sky-200">🚙 Followers ({followers.length})</span>
        <button onClick={() => addFollower(areaId)} className="rounded bg-sky-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-sky-500">+ Add Follower</button>
      </div>
      <p className="mb-2 text-[10px] leading-relaxed text-slate-500">A follower drives the chosen path in play mode (obstacle/spacing/signal-aware). Pick a path below; it previews at the path start in Edit Mode.</p>
      <div className="space-y-2">
        {followers.map((f) => (
          <div key={f.id} className="rounded-lg border border-slate-700 bg-slate-900/60 p-2">
            <div className="mb-1 flex items-center gap-2">
              <input value={f.name} onChange={(e) => updateFollower(f.id, { name: e.target.value })} className={`${inputCls} flex-1 font-semibold`} />
              <button onClick={() => removeFollower(f.id)} className="rounded bg-rose-700/70 px-2 py-1 text-[10px] text-white hover:bg-rose-600">Del</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className={lblCls}>Path
                <select value={f.pathId} onChange={(e) => updateFollower(f.id, { pathId: e.target.value })} className={inputCls}>
                  <option value="">— pick a path —</option>
                  {pathOptions.map((p) => <option key={p.id} value={p.id}>{p.name || p.id}</option>)}
                </select>
              </label>
              <label className={lblCls}>Kind
                <select value={f.kind} onChange={(e) => updateFollower(f.id, { kind: e.target.value as PathFollowerKind })} className={inputCls}>
                  {PATH_FOLLOWER_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </label>
              <label className={lblCls}>Speed
                <input type="number" step={0.5} value={f.speed} onChange={(e) => updateFollower(f.id, { speed: parseFloat(e.target.value) || 0 })} className={inputCls} />
              </label>
              <label className={lblCls}>Count (convoy)
                <input type="number" min={1} max={20} value={f.count} onChange={(e) => updateFollower(f.id, { count: parseInt(e.target.value) || 1 })} className={inputCls} />
              </label>
              <label className={lblCls}>Look ahead
                <input type="number" step={0.5} value={f.lookAhead} onChange={(e) => updateFollower(f.id, { lookAhead: parseFloat(e.target.value) || 0 })} className={inputCls} />
              </label>
              <label className={lblCls}>Min gap
                <input type="number" step={0.5} value={f.minGap} onChange={(e) => updateFollower(f.id, { minGap: parseFloat(e.target.value) || 0 })} className={inputCls} />
              </label>
            </div>
            <label className={`${lblCls} mt-2`}>Model (empty = box/capsule)
              <ModelPicker value={f.modelAssetId} onChange={(v) => updateFollower(f.id, { modelAssetId: v })} noneLabel="(primitive)" />
            </label>
            <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-300">
              <label className="flex items-center gap-1"><input type="checkbox" checked={f.enabled} onChange={(e) => updateFollower(f.id, { enabled: e.target.checked })} className="accent-sky-500" /> enabled</label>
              <label className="flex items-center gap-1"><input type="checkbox" checked={f.loop} onChange={(e) => updateFollower(f.id, { loop: e.target.checked })} className="accent-sky-500" /> loop</label>
              <label className="flex items-center gap-1"><input type="checkbox" checked={f.obeyTraffic !== false} onChange={(e) => updateFollower(f.id, { obeyTraffic: e.target.checked })} className="accent-sky-500" /> obey traffic</label>
              <label className="flex items-center gap-1"><input type="checkbox" checked={f.yieldToIncidents} onChange={(e) => updateFollower(f.id, { yieldToIncidents: e.target.checked })} className="accent-sky-500" /> yield to scenarios</label>
              <label className="flex items-center gap-1"><input type="checkbox" checked={f.canReroute} onChange={(e) => updateFollower(f.id, { canReroute: e.target.checked })} className="accent-sky-500" /> can reroute</label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
