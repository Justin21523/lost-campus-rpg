import { usePlayerStore } from '../../stores/playerStore';
import { useEditorMapPointStore } from '../../stores/editorMapPointStore';
import { useWorldSelectStore } from '../../stores/worldSelectStore';
import { Field, inp, lbl } from './editorShared';

// 📍 Map Points — labelled location markers per area. Each is gizmo-movable in 3D (🎯 selects it).
export const MapPointEditorTab = () => {
  const areaId = usePlayerStore((s) => s.currentAreaId);
  const points = useEditorMapPointStore((s) => s.points).filter((p) => p.areaId === areaId);
  const st = useEditorMapPointStore.getState();

  return (
    <div className="space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <span className={lbl}>📍 Map points · {areaId} ({points.length})</span>
        <button onClick={() => st.addPoint(areaId)} className="rounded bg-emerald-700/30 px-2 py-1 text-[11px] text-emerald-100 hover:bg-emerald-700/50">➕ point</button>
      </div>
      {points.length === 0 && <div className="text-slate-500">No map points in this area yet.</div>}
      {points.map((p) => (
        <div key={p.id} className="space-y-1.5 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
          <div className="flex items-center gap-2">
            <button onClick={() => useWorldSelectStore.getState().select(`${p.id}#mappoint`)} title="Select gizmo in 3D" className="rounded px-1 text-[11px] text-sky-300 hover:bg-slate-800">🎯</button>
            <input value={p.name} onChange={(e) => st.updatePoint(p.id, { name: e.target.value })} className={inp + ' flex-1'} placeholder="point name" />
            <button onClick={() => st.removePoint(p.id)} className="rounded px-1 text-[11px] text-rose-400 hover:bg-slate-800">🗑</button>
          </div>
          <Field label="icon (emoji)"><input value={p.icon ?? ''} onChange={(e) => st.updatePoint(p.id, { icon: e.target.value || undefined })} className={inp + ' w-24'} placeholder="📍" /></Field>
        </div>
      ))}
    </div>
  );
};
