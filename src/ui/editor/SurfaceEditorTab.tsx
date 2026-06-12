import { usePlayerStore } from '../../stores/playerStore';
import { useEditorSurfaceStore } from '../../stores/editorSurfaceStore';
import { useWorldSelectStore } from '../../stores/worldSelectStore';
import { SURFACE_TYPES, type SurfaceType } from '../../types/surface';
import { Field, inp, lbl } from './editorShared';

// 🛣 Surfaces — define surface materials (movement multipliers) + place flat zones in the area. Path followers
// driving over a zone read its maxSpeedMultiplier (slow on mud, fast on a boost surface). Drag a zone's gizmo
// in 3D (🎯 selects it).
export const SurfaceEditorTab = () => {
  const areaId = usePlayerStore((s) => s.currentAreaId);
  const surfaces = useEditorSurfaceStore((s) => s.surfaces);
  const zones = useEditorSurfaceStore((s) => s.zones).filter((z) => z.areaId === areaId);
  const st = useEditorSurfaceStore.getState();

  return (
    <div className="space-y-3 text-xs">
      {/* Surface definitions */}
      <section className="space-y-1.5">
        <div className="flex items-center justify-between"><span className={lbl}>Surface materials ({surfaces.length})</span>
          <button onClick={() => st.addSurface()} className="rounded bg-emerald-700/30 px-2 py-0.5 text-[11px] text-emerald-100 hover:bg-emerald-700/50">➕ surface</button></div>
        {surfaces.map((s) => (
          <div key={s.id} className="space-y-1.5 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
            <div className="flex items-center gap-2">
              <input value={s.name} onChange={(e) => st.updateSurface(s.id, { name: e.target.value })} className={inp + ' flex-1'} placeholder="surface name" />
              <button onClick={() => st.removeSurface(s.id)} className="rounded px-1 text-[11px] text-rose-400 hover:bg-slate-800">🗑</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="type"><select value={s.surfaceType} onChange={(e) => st.updateSurface(s.id, { surfaceType: e.target.value as SurfaceType })} className={inp}>{SURFACE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select></Field>
              <Field label="max speed ×"><input type="number" step={0.1} value={s.maxSpeedMultiplier} onChange={(e) => st.updateSurface(s.id, { maxSpeedMultiplier: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
              <Field label="accel ×"><input type="number" step={0.1} value={s.accelerationMultiplier} onChange={(e) => st.updateSurface(s.id, { accelerationMultiplier: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
              <Field label="braking ×"><input type="number" step={0.1} value={s.brakingMultiplier} onChange={(e) => st.updateSurface(s.id, { brakingMultiplier: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
            </div>
          </div>
        ))}
      </section>

      {/* Placed zones */}
      <section className="space-y-1.5">
        <div className="flex items-center justify-between"><span className={lbl}>Zones · {areaId} ({zones.length})</span>
          <button onClick={() => st.addZone(areaId)} className="rounded bg-emerald-700/30 px-2 py-0.5 text-[11px] text-emerald-100 hover:bg-emerald-700/50">➕ zone</button></div>
        {zones.map((z) => (
          <div key={z.id} className="space-y-1.5 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
            <div className="flex items-center gap-2">
              <button onClick={() => useWorldSelectStore.getState().select(`${z.id}#surfzone`)} title="Select gizmo in 3D" className="rounded px-1 text-[11px] text-cyan-300 hover:bg-slate-800">🎯</button>
              <span className="flex-1 text-[10px] text-slate-500">{z.id}</span>
              <label className="flex items-center gap-1 text-[11px] text-slate-300"><input type="checkbox" checked={z.enabled} onChange={(e) => st.updateZone(z.id, { enabled: e.target.checked })} className="accent-sky-500" /> on</label>
              <button onClick={() => st.removeZone(z.id)} className="rounded px-1 text-[11px] text-rose-400 hover:bg-slate-800">🗑</button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Field label="surface"><select value={z.surfaceId} onChange={(e) => st.updateZone(z.id, { surfaceId: e.target.value })} className={inp}><option value="">—</option>{surfaces.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field>
              <Field label="size X"><input type="number" value={z.size[0]} onChange={(e) => st.updateZone(z.id, { size: [parseFloat(e.target.value) || 0, z.size[1]] })} className={inp} /></Field>
              <Field label="size Z"><input type="number" value={z.size[1]} onChange={(e) => st.updateZone(z.id, { size: [z.size[0], parseFloat(e.target.value) || 0] })} className={inp} /></Field>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};
