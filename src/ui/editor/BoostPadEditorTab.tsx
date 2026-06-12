import { usePlayerStore } from '../../stores/playerStore';
import { useEditorBoostPadStore } from '../../stores/editorBoostPadStore';
import { useWorldSelectStore } from '../../stores/worldSelectStore';
import { BOOST_MODES, BOOST_EXIT_BEHAVIORS, type BoostMode, type BoostExitBehavior } from '../../types/boostPad';
import { Field, inp, lbl, Check, usePathOptions } from './editorShared';
import { IdSelect } from './idPickers';
import { ModelPicker } from './ModelPicker';

// ⚡ Boost Pads — pads that fire a boost when the player walks onto them (the player-push is surfaced on the
// game-event bus in this fork). Drag each pad's gizmo in 3D (🎯 selects it).
export const BoostPadEditorTab = () => {
  const areaId = usePlayerStore((s) => s.currentAreaId);
  const pads = useEditorBoostPadStore((s) => s.pads).filter((p) => p.areaId === areaId);
  const st = useEditorBoostPadStore.getState();
  const pathOptions = usePathOptions();

  return (
    <div className="space-y-3 text-xs">
      <div className="flex items-center justify-between">
        <span className={lbl}>⚡ Boost pads · {areaId} ({pads.length})</span>
        <button onClick={() => st.addPad(areaId)} className="rounded bg-emerald-700/30 px-2 py-1 text-[11px] text-emerald-100 hover:bg-emerald-700/50">➕ pad</button>
      </div>
      {pads.length === 0 && <div className="text-slate-500">No boost pads in this area yet.</div>}
      {pads.map((p) => (
        <div key={p.id} className="space-y-1.5 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
          <div className="flex items-center gap-2">
            <button onClick={() => useWorldSelectStore.getState().select(`${p.id}#pad`)} title="Select gizmo in 3D" className="rounded px-1 text-[11px] text-cyan-300 hover:bg-slate-800">🎯</button>
            <Check label="enabled" checked={p.enabled} onChange={(v) => st.updatePad(p.id, { enabled: v })} />
            <span className="flex-1 text-[10px] text-slate-500">{p.id}</span>
            <button onClick={() => st.removePad(p.id)} className="rounded px-1 text-[11px] text-rose-400 hover:bg-slate-800">🗑</button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="mode"><select value={p.boostMode} onChange={(e) => st.updatePad(p.id, { boostMode: e.target.value as BoostMode })} className={inp}>{BOOST_MODES.map((m) => <option key={m} value={m}>{m}</option>)}</select></Field>
            <Field label="exit"><select value={p.exitBehavior} onChange={(e) => st.updatePad(p.id, { exitBehavior: e.target.value as BoostExitBehavior })} className={inp}>{BOOST_EXIT_BEHAVIORS.map((m) => <option key={m} value={m}>{m}</option>)}</select></Field>
            <Field label="boost speed"><input type="number" value={p.boostSpeed} onChange={(e) => st.updatePad(p.id, { boostSpeed: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
            <Field label="duration (s)"><input type="number" step={0.5} value={p.duration} onChange={(e) => st.updatePad(p.id, { duration: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
            <Field label="cooldown (s)"><input type="number" step={0.5} value={p.cooldown} onChange={(e) => st.updatePad(p.id, { cooldown: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
            <Field label="rotation Y (rad)"><input type="number" step={0.1} value={p.rotation?.[1] ?? 0} onChange={(e) => st.updatePad(p.id, { rotation: [0, parseFloat(e.target.value) || 0, 0] })} className={inp} /></Field>
          </div>
          <Check label="enter path-follow" checked={p.enterPathFollow} onChange={(v) => st.updatePad(p.id, { enterPathFollow: v })} />
          {p.enterPathFollow && <Field label="linked path"><IdSelect value={p.linkedPathId} onChange={(v) => st.updatePad(p.id, { linkedPathId: v })} options={pathOptions} placeholder="(pick a path)" /></Field>}
          <Field label="model (empty = disc)"><ModelPicker value={p.modelAssetId} onChange={(v) => st.updatePad(p.id, { modelAssetId: v })} noneLabel="(disc)" /></Field>
        </div>
      ))}
    </div>
  );
};
