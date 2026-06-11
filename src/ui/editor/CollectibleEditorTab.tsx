import { useEditorCollectibleStore } from '../../stores/editorCollectibleStore';
import { COLLECTIBLE_SHAPES, type CollectibleShape } from '../../types/collectible';
import { ABILITY_TYPES, type AbilityType } from '../../types/ability';
import { Field, inp, lbl, Check } from './editorShared';

// 🟡 Collectibles tab — tune the primitive collectible economy: resources (threshold → ability) + collectible
// types (shape / colour / value / which resource / scatter counts). Applies live; respawns on area re-entry.
export const CollectibleEditorTab = () => {
  const types = useEditorCollectibleStore((s) => s.types);
  const resources = useEditorCollectibleStore((s) => s.resources);
  const st = useEditorCollectibleStore.getState();

  return (
    <div className="space-y-3 text-xs">
      {/* Resources */}
      <section className="space-y-1.5">
        <div className="flex items-center justify-between"><span className={lbl}>Resources ({resources.length})</span>
          <button onClick={() => st.addResource()} className="rounded bg-emerald-700/30 px-2 py-0.5 text-[11px] text-emerald-100 hover:bg-emerald-700/50">➕ resource</button></div>
        {resources.map((r) => (
          <div key={r.id} className="space-y-1.5 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
            <div className="flex items-center gap-2">
              <input type="color" value={r.color} onChange={(e) => st.updateResource(r.id, { color: e.target.value })} className="h-6 w-8 rounded border-0 bg-transparent" />
              <input value={r.name} onChange={(e) => st.updateResource(r.id, { name: e.target.value })} className={inp + ' flex-1'} placeholder="resource name" />
              <button onClick={() => st.removeResource(r.id)} className="rounded px-1 text-[11px] text-rose-400 hover:bg-slate-800">🗑</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Field label="threshold"><input type="number" value={r.threshold} onChange={(e) => st.updateResource(r.id, { threshold: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
              <Field label="ability (on threshold)">
                <select value={r.abilityType ?? ''} onChange={(e) => st.updateResource(r.id, { abilityType: (e.target.value || undefined) as AbilityType | undefined })} className={inp}>
                  <option value="">(none)</option>{ABILITY_TYPES.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </Field>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Check label="auto-fire" checked={r.auto} onChange={(v) => st.updateResource(r.id, { auto: v })} />
              {!r.auto && <Field label="spend key (code)"><input value={r.key ?? ''} onChange={(e) => st.updateResource(r.id, { key: e.target.value || undefined })} placeholder="KeyZ" className={inp + ' w-24'} /></Field>}
            </div>
          </div>
        ))}
      </section>

      {/* Types */}
      <section className="space-y-1.5">
        <div className="flex items-center justify-between"><span className={lbl}>Collectible types ({types.length})</span>
          <button onClick={() => st.addType()} className="rounded bg-emerald-700/30 px-2 py-0.5 text-[11px] text-emerald-100 hover:bg-emerald-700/50">➕ type</button></div>
        {types.map((t) => (
          <div key={t.id} className="space-y-1.5 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
            <div className="flex items-center gap-2">
              <input type="color" value={t.color} onChange={(e) => st.updateType(t.id, { color: e.target.value })} className="h-6 w-8 rounded border-0 bg-transparent" />
              <input value={t.name} onChange={(e) => st.updateType(t.id, { name: e.target.value })} className={inp + ' flex-1'} placeholder="collectible name" />
              <button onClick={() => st.removeType(t.id)} className="rounded px-1 text-[11px] text-rose-400 hover:bg-slate-800">🗑</button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <Field label="shape">
                <select value={t.shape} onChange={(e) => st.updateType(t.id, { shape: e.target.value as CollectibleShape })} className={inp}>
                  {COLLECTIBLE_SHAPES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="fills resource">
                <select value={t.resourceId} onChange={(e) => st.updateType(t.id, { resourceId: e.target.value })} className={inp}>
                  {resources.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </Field>
              <Field label="value"><input type="number" value={t.value} onChange={(e) => st.updateType(t.id, { value: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
              <Field label="size"><input type="number" step={0.05} value={t.size} onChange={(e) => st.updateType(t.id, { size: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
              <Field label="ground count"><input type="number" value={t.count} onChange={(e) => st.updateType(t.id, { count: parseInt(e.target.value) || 0 })} className={inp} /></Field>
              <Field label="air count"><input type="number" value={t.airCount ?? 0} onChange={(e) => st.updateType(t.id, { airCount: parseInt(e.target.value) || 0 })} className={inp} /></Field>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};
