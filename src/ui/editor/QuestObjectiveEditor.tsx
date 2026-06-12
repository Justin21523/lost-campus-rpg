import { useMemo } from 'react';
import type { EditorObjective, EditorObjectiveType } from '../../types/editorQuest';
import { EDITOR_OBJECTIVE_TYPES } from '../../types/editorQuest';
import { useEditorQuestStore } from '../../stores/editorQuestStore';
import { SEED_NPCS } from '../../data/npcs';
import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { YOKAI_DEFINITIONS } from '../../data/yokaiDefinitions';
import { SEED_DOORS } from '../../data/doors';
import { SEED_AREAS } from '../../data/areas';
import { MODEL_ASSETS, MODEL_CATEGORY_ORDER, modelAnimationNames } from '../../data/yokaiModelAssets';
import { editorSpawn } from '../../stores/sceneEditStore';
import { Field, inp, lbl } from './triggerEditorShared';

const CAT_LABEL: Record<string, string> = { yokai: 'Characters', decor: 'Decor', props: 'Props', buildings: 'Buildings', ground: 'Ground', kit: 'Kit', scenes: 'Scenes', markers: 'Markers' };
const MODEL_GROUPS = (() => {
  const byCat: Record<string, string[]> = {};
  for (const [id, a] of Object.entries(MODEL_ASSETS)) (byCat[a.category] ??= []).push(id);
  return MODEL_CATEGORY_ORDER.filter((c) => byCat[c]?.length).map((c) => ({ cat: c, ids: byCat[c].sort() }));
})();

// Which id list seeds the target datalist for each objective type.
const TARGET_KIND: Record<EditorObjectiveType, 'npc' | 'item' | 'area' | 'trigger' | 'yokai' | 'door' | 'none'> = {
  talkToNPC: 'npc', collectItem: 'item', visitArea: 'area', inspectObject: 'trigger',
  discoverYokai: 'yokai', recruitYokai: 'yokai', defeatYokai: 'yokai', defeatBoss: 'yokai',
  completeActivity: 'none', completeDispatchTask: 'none', unlockDoor: 'door', triggerEvent: 'trigger',
  reachLocation: 'area', increaseFriendship: 'yokai', useTravelGate: 'trigger',
  reachLevel: 'none', earnCoins: 'none', custom: 'trigger',
};

// Phase 101 — edit one quest objective: type, target (context datalist), count, optional, marker.
export const QuestObjectiveEditor = ({ questId, obj, index, count }: { questId: string; obj: EditorObjective; index: number; count: number }) => {
  const update = useEditorQuestStore((s) => s.updateObjective);
  const remove = useEditorQuestStore((s) => s.removeObjective);
  const move = useEditorQuestStore((s) => s.moveObjective);
  const editorNpcs = useEditorNpcStore((s) => s.addedNpcs);
  const triggers = useEditorTriggerStore((s) => s.triggers);

  const set = (patch: Partial<EditorObjective>) => update(questId, obj.id, patch);
  const kind = TARGET_KIND[obj.type];
  const options = useMemo(() => {
    switch (kind) {
      case 'npc': return [...SEED_NPCS.map((n) => n.id), ...editorNpcs.map((n) => n.id)];
      case 'trigger': return triggers.map((t) => t.id);
      case 'yokai': return YOKAI_DEFINITIONS.map((y) => y.id);
      case 'door': return SEED_DOORS.map((d) => d.id);
      case 'area': return SEED_AREAS.map((a) => a.id);
      default: return [];
    }
  }, [kind, editorNpcs, triggers]);

  return (
    <div className="space-y-1 rounded border border-slate-700/60 bg-slate-900/50 p-2">
      <div className="flex items-center gap-1 text-[10px] text-slate-400">
        <span className="font-mono text-slate-500">#{index + 1}</span>
        <button onClick={() => move(questId, obj.id, -1)} disabled={index === 0} className="rounded px-1 hover:bg-slate-800 disabled:opacity-30">▲</button>
        <button onClick={() => move(questId, obj.id, 1)} disabled={index === count - 1} className="rounded px-1 hover:bg-slate-800 disabled:opacity-30">▼</button>
        <label className="ml-auto flex items-center gap-1"><input type="checkbox" checked={!!obj.isOptional} onChange={(e) => set({ isOptional: e.target.checked })} className="accent-sky-500" />optional</label>
        <button onClick={() => remove(questId, obj.id)} className="rounded px-1 text-red-300 hover:bg-red-700/30">🗑</button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="type">
          <select value={obj.type} onChange={(e) => set({ type: e.target.value as EditorObjectiveType })} className={inp}>
            {EDITOR_OBJECTIVE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>
        <Field label={obj.type === 'increaseFriendship' || obj.type === 'reachLevel' ? 'level (count)' : 'count'}>
          <input type="number" min={1} value={obj.requiredCount ?? 1} onChange={(e) => set({ requiredCount: parseInt(e.target.value, 10) || 1 })} className={inp} />
        </Field>
        <Field label={`target (${kind})`}>
          {options.length > 0 ? (
            <select value={obj.targetId ?? ''} onChange={(e) => set({ targetId: e.target.value || undefined })} className={inp}>
              <option value="">(choose {kind})</option>
              {options.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : (
            <input value={obj.targetId ?? ''} onChange={(e) => set({ targetId: e.target.value || undefined })} placeholder="target id" className={inp} />
          )}
        </Field>
        <Field label="description (optional)"><input value={obj.description ?? ''} onChange={(e) => set({ description: e.target.value })} placeholder="(auto)" className={inp} /></Field>
      </div>
      {/* marker position */}
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <div className="mb-0.5 flex items-center gap-1">
            <span className={lbl}>marker</span>
            <button onClick={() => set({ markerPosition: [editorSpawn.x, editorSpawn.y, editorSpawn.z], relatedAreaId: obj.relatedAreaId })} title="Set to camera focus" className="rounded px-1 text-[10px] text-slate-400 hover:bg-slate-800">📍 set</button>
            {obj.markerPosition && <button onClick={() => set({ markerPosition: undefined })} className="rounded px-1 text-[10px] text-red-300 hover:bg-red-700/30">clear</button>}
          </div>
          <div className="flex gap-1">
            {([0, 1, 2] as const).map((i) => (
              <input key={i} type="number" step={0.5} value={obj.markerPosition?.[i] ?? 0} onChange={(e) => { const p = [...(obj.markerPosition ?? [0, 0, 0])] as [number, number, number]; p[i] = parseFloat(e.target.value) || 0; set({ markerPosition: p }); }} className={inp} />
            ))}
          </div>
        </div>
        <Field label="markerArea">
          <select value={obj.relatedAreaId ?? ''} onChange={(e) => set({ relatedAreaId: e.target.value || undefined })} className={inp}>
            <option value="">(quest areas)</option>
            {SEED_AREAS.map((a) => <option key={a.id} value={a.id}>{a.id}</option>)}
          </select>
        </Field>
      </div>
      {/* Marker appearance — a real 3D model (like an NPC) with colour + animation. */}
      <div className="grid grid-cols-3 gap-2">
        <Field label="marker model">
          <select value={obj.markerModelAssetId ?? ''} onChange={(e) => set({ markerModelAssetId: e.target.value || undefined })} className={inp}>
            <option value="">(diamond marker)</option>
            {MODEL_GROUPS.map((g) => <optgroup key={g.cat} label={CAT_LABEL[g.cat] ?? g.cat}>{g.ids.map((id) => <option key={id} value={id}>{id}</option>)}</optgroup>)}
          </select>
        </Field>
        <Field label="marker animation">
          <select value={obj.markerAnimation ?? 'idle'} onChange={(e) => set({ markerAnimation: e.target.value })} disabled={!obj.markerModelAssetId} className={inp}>
            {modelAnimationNames(obj.markerModelAssetId).map((an) => <option key={an} value={an}>{an}</option>)}
          </select>
        </Field>
        <Field label="marker color"><input type="color" value={obj.markerColor ?? '#fbbf24'} onChange={(e) => set({ markerColor: e.target.value })} className="h-7 w-full rounded bg-slate-800" /></Field>
      </div>
    </div>
  );
};
