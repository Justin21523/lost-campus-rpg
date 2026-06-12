import { usePlayerStore } from '../../stores/playerStore';
import { editorSpawn } from '../../stores/sceneEditStore';
import { useEditorLayoutStore } from '../../stores/editorLayoutStore';
import type { CollisionShape } from '../../game/edit/sceneEditMerge';
import { Field, inp, lbl } from './editorShared';
import { ModelPicker } from './ModelPicker';

// 🧱 Layout — per-area swappable presets of placed GLB models. Pick a model to add it (auto-selects a preset);
// each piece is gizmo-movable in 3D (click it). Ported from the POLI kit fork (ground re-paving dropped).
const COLLISIONS: CollisionShape[] = ['none', 'cuboid', 'hull', 'trimesh'];

export const LayoutEditorTab = () => {
  const areaId = usePlayerStore((s) => s.currentAreaId);
  const presets = useEditorLayoutStore((s) => s.presets[areaId]) ?? [];
  const activeId = useEditorLayoutStore((s) => s.activePresetId[areaId]);
  const st = useEditorLayoutStore.getState();
  const active = presets.find((p) => p.id === activeId) ?? presets[0];

  const addModel = (assetId: string | undefined) => {
    if (!assetId) return;
    st.addPiece(areaId, assetId, [Math.round(editorSpawn.x * 100) / 100, 0, Math.round(editorSpawn.z * 100) / 100]);
  };

  return (
    <div className="space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <span className={lbl}>🧱 Layout presets · {areaId} ({presets.length})</span>
        <button onClick={() => st.addPreset(areaId)} className="rounded bg-emerald-700/30 px-2 py-1 text-[11px] text-emerald-100 hover:bg-emerald-700/50">➕ preset</button>
      </div>

      {/* Preset switcher */}
      {presets.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {presets.map((p) => (
            <button key={p.id} onClick={() => st.switchPreset(areaId, p.id)} className={`rounded px-2 py-1 text-[11px] ${p.id === active?.id ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>{p.name}</button>
          ))}
        </div>
      )}

      {active && (
        <div className="space-y-2 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
          <div className="flex items-center gap-2">
            <input value={active.name} onChange={(e) => st.renamePreset(areaId, active.id, e.target.value)} className={inp + ' flex-1 font-semibold'} />
            <button onClick={() => st.duplicatePreset(areaId, active.id)} className="rounded bg-slate-700 px-2 py-1 text-[10px] text-slate-100 hover:bg-slate-600">Dup</button>
            <button onClick={() => { if (confirm(`Delete preset “${active.name}”?`)) st.deletePreset(areaId, active.id); }} className="rounded bg-rose-700/70 px-2 py-1 text-[10px] text-white hover:bg-rose-600">Del</button>
          </div>

          <Field label="add a model (auto-places at the camera spot)">
            <ModelPicker value={undefined} onChange={addModel} allowNone={false} noneLabel="" />
          </Field>

          <div className="border-t border-slate-700/60 pt-2">
            <span className="text-[10px] font-semibold text-slate-400">Pieces ({active.pieces.length}) — drag each in 3D to move</span>
            <div className="mt-1 space-y-1">
              {active.pieces.map((pc) => (
                <div key={pc.id} className="flex items-center gap-2 rounded bg-slate-800/70 px-2 py-1">
                  <span className="flex-1 truncate text-[10px] text-slate-300">{pc.assetId}</span>
                  <input type="number" step={0.5} value={pc.normalize ?? 0} title="normalize size (0 = default)" onChange={(e) => st.updatePiece(areaId, pc.id, { normalize: parseFloat(e.target.value) || undefined })} className={inp + ' w-16'} />
                  <select value={pc.collision ?? 'trimesh'} onChange={(e) => st.updatePiece(areaId, pc.id, { collision: e.target.value as CollisionShape })} className="rounded bg-slate-800 px-1 py-1 text-[10px] text-slate-100">
                    {COLLISIONS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <button onClick={() => st.removePiece(areaId, pc.id)} className="rounded px-1 text-[10px] text-rose-300 hover:bg-slate-700">✕</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {presets.length === 0 && <div className="text-slate-500">No layout presets yet — add one, then pick models to place.</div>}
    </div>
  );
};
