import { usePlayerStore } from '../../stores/playerStore';
import { useEditorPortalStore } from '../../stores/editorPortalStore';
import { useSceneEditStore } from '../../stores/sceneEditStore';
import { objKey } from '../../game/edit/sceneEditMerge';
import { PORTAL_ACTIVATIONS, type PortalActivation } from '../../types/portal';
import { Field, inp, lbl, Check, useAreaOptions } from './editorShared';
import { IdSelect } from './idPickers';
import { ModelPicker } from './ModelPicker';

// 🚪 Portals — doors that travel the player to a target area (approach b: target area + explicit spawn, via
// playerStore.travelToArea). Position is gizmo-movable (click the portal in 3D). Ported from the POLI kit fork.
export const PortalEditorTab = () => {
  const areaId = usePlayerStore((s) => s.currentAreaId);
  const portals = useEditorPortalStore((s) => s.portals).filter((p) => p.areaId === areaId);
  const overrides = useSceneEditStore((s) => s.overrides);
  const st = useEditorPortalStore.getState();
  const areaOptions = useAreaOptions();

  return (
    <div className="space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <span className={lbl}>🚪 Portals · {areaId} ({portals.length})</span>
        <button onClick={() => st.addPortal(areaId)} className="rounded bg-emerald-700/30 px-2 py-1 text-[11px] text-emerald-100 hover:bg-emerald-700/50">➕ portal</button>
      </div>
      {portals.length === 0 && <div className="text-slate-500">No portals in this area yet.</div>}
      {portals.map((p) => {
        const livePos = (overrides[objKey(p.areaId, 'landmark', p.id)]?.position ?? p.position) as [number, number, number];
        return (
          <div key={p.id} className="space-y-1.5 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
            <div className="flex items-center gap-2">
              <input value={p.name} onChange={(e) => st.updatePortal(p.id, { name: e.target.value })} className={inp + ' flex-1'} placeholder="portal name" />
              <button onClick={() => st.removePortal(p.id)} className="rounded px-1 text-[11px] text-rose-400 hover:bg-slate-800">🗑</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="target area"><IdSelect value={p.targetAreaId} onChange={(v) => st.updatePortal(p.id, { targetAreaId: v ?? p.areaId })} options={areaOptions} placeholder="(area)" /></Field>
              <Field label="activation"><select value={p.activation} onChange={(e) => st.updatePortal(p.id, { activation: e.target.value as PortalActivation })} className={inp}>{PORTAL_ACTIVATIONS.map((a) => <option key={a} value={a}>{a}</option>)}</select></Field>
              <Field label="radius"><input type="number" step={0.5} value={p.radius ?? 2.5} onChange={(e) => st.updatePortal(p.id, { radius: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
              <Field label="rotation Y (rad)"><input type="number" step={0.1} value={p.rotation ?? 0} onChange={(e) => st.updatePortal(p.id, { rotation: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
            </div>
            <Field label="target spawn (x / y / z) — empty = paired door / area spawn">
              <div className="flex gap-1">
                {([0, 1, 2] as const).map((a) => (
                  <input key={a} type="number" step={0.5} value={p.targetSpawn?.[a] ?? 0} className={inp + ' w-0 flex-1'} onChange={(e) => {
                    const cur = p.targetSpawn ?? [0, 0, 0]; const next = [...cur] as [number, number, number]; next[a] = parseFloat(e.target.value) || 0; st.updatePortal(p.id, { targetSpawn: next });
                  }} />
                ))}
              </div>
            </Field>
            <div className="flex flex-wrap items-center gap-3">
              <Check label="locked" checked={!!p.locked} onChange={(v) => st.updatePortal(p.id, { locked: v })} />
              <Check label="interior" checked={!!p.interior} onChange={(v) => st.updatePortal(p.id, { interior: v })} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="requires item id"><input value={p.requiresItemId ?? ''} onChange={(e) => st.updatePortal(p.id, { requiresItemId: e.target.value || undefined })} className={inp} placeholder="(none)" /></Field>
              <Field label="requires flag"><input value={p.requiresFlag ?? ''} onChange={(e) => st.updatePortal(p.id, { requiresFlag: e.target.value || undefined })} className={inp} placeholder="(none)" /></Field>
            </div>
            <Field label="model (empty = arch)"><ModelPicker value={p.modelAssetId} onChange={(v) => st.updatePortal(p.id, { modelAssetId: v })} noneLabel="(arch)" /></Field>
            <div className="text-[10px] text-slate-500">Live position (drag the portal in 3D): {livePos.map((v) => Math.round(v * 10) / 10).join(', ')}</div>
          </div>
        );
      })}
    </div>
  );
};
