import { usePlayerStore } from '../../stores/playerStore';
import { useEditorCollisionStore } from '../../stores/editorCollisionStore';
import { useEditorAnimationStore } from '../../stores/editorAnimationStore';
import { useWorldSelectStore } from '../../stores/worldSelectStore';
import { COLLISION_OBJECT_TYPES, type CollisionObjectType, type CollisionPhase, type ReactionAction } from '../../types/collision';
import { ANIMATION_LAYERS, type AnimationLayer } from '../../types/animationDef';
import { Field, inp, lbl, csv, parseCsv } from './editorShared';
import { ActionEditor } from './ActionEditor';

// 💥 Reactions — classified collision objects (+ gizmo) → data-driven reaction rules (match types/tags/phase →
// action chain) + animation definitions. At runtime every reaction action is surfaced on the game-event bus.
const PHASES: CollisionPhase[] = ['enter', 'stay', 'exit', 'impact'];

export const ReactionsEditorTab = () => {
  const areaId = usePlayerStore((s) => s.currentAreaId);
  const objects = useEditorCollisionStore((s) => s.objects).filter((o) => o.areaId === areaId);
  const rules = useEditorCollisionStore((s) => s.rules);
  const defs = useEditorAnimationStore((s) => s.definitions);
  const cs = useEditorCollisionStore.getState();
  const as = useEditorAnimationStore.getState();

  return (
    <div className="space-y-3 text-xs">
      {/* Collision objects */}
      <section className="space-y-1.5">
        <div className="flex items-center justify-between"><span className={lbl}>Collision objects · {areaId} ({objects.length})</span>
          <button onClick={() => cs.addObject(areaId)} className="rounded bg-emerald-700/30 px-2 py-0.5 text-[11px] text-emerald-100 hover:bg-emerald-700/50">➕ object</button></div>
        {objects.map((o) => (
          <div key={o.id} className="space-y-1.5 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
            <div className="flex items-center gap-2">
              <button onClick={() => useWorldSelectStore.getState().select(`${o.id}#collobj`)} title="Select gizmo in 3D" className="rounded px-1 text-[11px] text-cyan-300 hover:bg-slate-800">🎯</button>
              <input value={o.label ?? ''} onChange={(e) => cs.updateObject(o.id, { label: e.target.value })} className={inp + ' flex-1'} placeholder="label" />
              <button onClick={() => cs.removeObject(o.id)} className="rounded px-1 text-[11px] text-rose-400 hover:bg-slate-800">🗑</button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Field label="type"><select value={o.objectType} onChange={(e) => cs.updateObject(o.id, { objectType: e.target.value as CollisionObjectType })} className={inp}>{COLLISION_OBJECT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select></Field>
              <Field label="solid"><select value={o.solid ? '1' : '0'} onChange={(e) => cs.updateObject(o.id, { solid: e.target.value === '1' })} className={inp}><option value="1">solid</option><option value="0">sensor</option></select></Field>
              <Field label="tags (csv)"><input value={csv(o.tags)} onChange={(e) => cs.updateObject(o.id, { tags: parseCsv(e.target.value) })} className={inp} /></Field>
              <Field label="size X"><input type="number" value={o.size[0]} onChange={(e) => cs.updateObject(o.id, { size: [parseFloat(e.target.value) || 0, o.size[1], o.size[2]] })} className={inp} /></Field>
              <Field label="size Y"><input type="number" value={o.size[1]} onChange={(e) => cs.updateObject(o.id, { size: [o.size[0], parseFloat(e.target.value) || 0, o.size[2]] })} className={inp} /></Field>
              <Field label="size Z"><input type="number" value={o.size[2]} onChange={(e) => cs.updateObject(o.id, { size: [o.size[0], o.size[1], parseFloat(e.target.value) || 0] })} className={inp} /></Field>
            </div>
          </div>
        ))}
      </section>

      {/* Reaction rules */}
      <section className="space-y-1.5">
        <div className="flex items-center justify-between"><span className={lbl}>Reaction rules ({rules.length})</span>
          <button onClick={() => cs.addRule()} className="rounded bg-emerald-700/30 px-2 py-0.5 text-[11px] text-emerald-100 hover:bg-emerald-700/50">➕ rule</button></div>
        {rules.map((r) => (
          <div key={r.id} className="space-y-1.5 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
            <div className="flex items-center gap-2">
              <input type="checkbox" checked={r.enabled} onChange={(e) => cs.updateRule(r.id, { enabled: e.target.checked })} className="accent-sky-500" />
              <input value={r.name} onChange={(e) => cs.updateRule(r.id, { name: e.target.value })} className={inp + ' flex-1'} placeholder="rule name" />
              <button onClick={() => cs.removeRule(r.id)} className="rounded px-1 text-[11px] text-rose-400 hover:bg-slate-800">🗑</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="source types (csv)"><input value={csv(r.sourceTypes)} onChange={(e) => cs.updateRule(r.id, { sourceTypes: parseCsv(e.target.value) as CollisionObjectType[] })} className={inp} /></Field>
              <Field label="target types (csv)"><input value={csv(r.targetTypes)} onChange={(e) => cs.updateRule(r.id, { targetTypes: parseCsv(e.target.value) as CollisionObjectType[] })} className={inp} /></Field>
              <Field label="phases (csv)"><input value={csv(r.phases)} onChange={(e) => cs.updateRule(r.id, { phases: parseCsv(e.target.value) as CollisionPhase[] })} className={inp} placeholder={PHASES.join(',')} /></Field>
              <Field label="priority / cooldown"><div className="flex gap-1"><input type="number" value={r.priority} onChange={(e) => cs.updateRule(r.id, { priority: parseInt(e.target.value) || 0 })} className={inp} title="priority" /><input type="number" step={0.5} value={r.cooldown} onChange={(e) => cs.updateRule(r.id, { cooldown: parseFloat(e.target.value) || 0 })} className={inp} title="cooldown (s)" /></div></Field>
            </div>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-300"><input type="checkbox" checked={r.oncePerContact} onChange={(e) => cs.updateRule(r.id, { oncePerContact: e.target.checked })} className="accent-sky-500" /> once per contact</label>
            <div className="rounded border border-slate-700/50 bg-slate-900/50 p-1.5">
              <div className="flex items-center justify-between"><span className={lbl}>actions ({r.actions.length})</span>
                <button onClick={() => cs.updateRule(r.id, { actions: [...r.actions, { type: 'emitGameEvent', event: '' }] })} className="rounded bg-sky-700/30 px-1.5 text-[11px] text-sky-100 hover:bg-sky-700/50">➕</button></div>
              <div className="mt-1 space-y-1">
                {r.actions.map((a: ReactionAction, i) => (
                  <ActionEditor key={i} value={a} onChange={(na) => cs.updateRule(r.id, { actions: r.actions.map((x, j) => (j === i ? na : x)) })} onRemove={() => cs.updateRule(r.id, { actions: r.actions.filter((_, j) => j !== i) })} />
                ))}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Animation definitions */}
      <section className="space-y-1.5">
        <div className="flex items-center justify-between"><span className={lbl}>Animation definitions ({defs.length})</span>
          <button onClick={() => as.addDefinition()} className="rounded bg-emerald-700/30 px-2 py-0.5 text-[11px] text-emerald-100 hover:bg-emerald-700/50">➕ animation</button></div>
        {defs.map((d) => (
          <div key={d.id} className="space-y-1.5 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
            <div className="flex items-center gap-2">
              <input value={d.displayName} onChange={(e) => as.updateDefinition(d.id, { displayName: e.target.value })} className={inp + ' flex-1'} placeholder="display name" />
              <button onClick={() => as.removeDefinition(d.id)} className="rounded px-1 text-[11px] text-rose-400 hover:bg-slate-800">🗑</button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Field label="clip name"><input value={d.clipName} onChange={(e) => as.updateDefinition(d.id, { clipName: e.target.value })} className={inp} placeholder="GLB clip" /></Field>
              <Field label="layer"><select value={d.layer} onChange={(e) => as.updateDefinition(d.id, { layer: e.target.value as AnimationLayer })} className={inp}>{ANIMATION_LAYERS.map((l) => <option key={l} value={l}>{l}</option>)}</select></Field>
              <Field label="speed / loop"><div className="flex items-center gap-1"><input type="number" step={0.1} value={d.speed} onChange={(e) => as.updateDefinition(d.id, { speed: parseFloat(e.target.value) || 0 })} className={inp} title="speed" /><input type="checkbox" checked={d.loop} onChange={(e) => as.updateDefinition(d.id, { loop: e.target.checked })} className="accent-sky-500" title="loop" /></div></Field>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};
