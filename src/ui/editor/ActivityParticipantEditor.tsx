import { useMemo } from 'react';
import type { EditorActivity, EditorActivityParticipantRule, ActivityParticipantSlot, ActivitySlotRole } from '../../types/editorActivity';
import { ACTIVITY_SLOT_ROLES, ACTIVITY_SLOT_COLOR } from '../../types/editorActivity';
import type { YokaiRole } from '../../types/yokai';
import { YOKAI_DEFINITIONS, getYokaiDefinition } from '../../data/yokaiDefinitions';
import { MODEL_ASSETS, MODEL_CATEGORY_ORDER, modelAnimationNames } from '../../data/yokaiModelAssets';
import { AI_PROFILES } from '../../data/battleAI';
import { useEditorActivityStore } from '../../stores/editorActivityStore';

const inp = 'rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-100';
const ROLES: YokaiRole[] = ['attacker', 'guardian', 'scout', 'support'];
const YOKAI = YOKAI_DEFINITIONS.map((y) => ({ id: y.id, label: y.commonEnglishName }));
const AI_IDS = Object.keys(AI_PROFILES);
const CAT_LABEL: Record<string, string> = { yokai: 'Characters', decor: 'Decor', props: 'Props', buildings: 'Buildings', ground: 'Ground', kit: 'Kit', scenes: 'Scenes', markers: 'Markers' };

const YokaiMultiPicker = ({ label, ids, onChange }: { label: string; ids: string[]; onChange: (v: string[]) => void }) => (
  <div>
    <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</div>
    <select value="" onChange={(e) => { const id = e.target.value; if (id && !ids.includes(id)) onChange([...ids, id]); }} className={`w-full ${inp}`}>
      <option value="">+ add yokai…</option>
      {YOKAI.map((y) => <option key={y.id} value={y.id}>{y.label}</option>)}
    </select>
    <div className="mt-1 flex flex-wrap gap-1">
      {ids.map((id) => (
        <span key={id} className="flex items-center gap-1 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-200">
          {YOKAI.find((y) => y.id === id)?.label ?? id}
          <button onClick={() => onChange(ids.filter((x) => x !== id))} className="text-red-300 hover:text-red-200">✕</button>
        </span>
      ))}
    </div>
  </div>
);

// One placed participant slot: yokai / level / model / animation / colour / AI / skills + gizmo place.
const SlotRow = ({ slot, index, modelGroups }: { slot: ActivityParticipantSlot; index: number; modelGroups: { cat: string; ids: string[] }[] }) => {
  const update = useEditorActivityStore((s) => s.updateParticipant);
  const remove = useEditorActivityStore((s) => s.removeParticipant);
  const selectPoint = useEditorActivityStore((s) => s.selectPoint);
  const selectedPoint = useEditorActivityStore((s) => s.selectedPoint);
  const set = (p: Partial<ActivityParticipantSlot>) => update(index, p);
  const isPlaced = selectedPoint?.field === 'participant' && selectedPoint.index === index;
  const skillPool = slot.yokaiId ? (getYokaiDefinition(slot.yokaiId)?.skillIds ?? []) : [];
  const animOptions = modelAnimationNames(slot.modelAssetId);

  return (
    <div className="space-y-1 rounded border border-slate-700/60 bg-slate-900/50 p-2">
      <div className="flex items-center gap-1">
        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: slot.color ?? ACTIVITY_SLOT_COLOR[slot.role] }} />
        <select value={slot.role} onChange={(e) => { const role = e.target.value as ActivitySlotRole; set({ role, color: ACTIVITY_SLOT_COLOR[role] }); }} className={inp}>
          {ACTIVITY_SLOT_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <button onClick={() => selectPoint({ field: 'participant', index })} className={`rounded px-1.5 py-0.5 text-[10px] ${isPlaced ? 'bg-sky-600/40 text-sky-100' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`} title="Select to drag position with the world gizmo">📍 place</button>
        <button onClick={() => remove(index)} className="ml-auto rounded px-1 text-[11px] text-red-300 hover:bg-red-700/30">✕</button>
      </div>
      <div className="grid grid-cols-2 gap-1">
        <select value={slot.yokaiId ?? ''} onChange={(e) => set({ yokaiId: e.target.value || undefined })} className={inp}>
          <option value="">(yokai…)</option>
          {YOKAI.map((y) => <option key={y.id} value={y.id}>{y.label}</option>)}
        </select>
        <label className="flex items-center gap-1 text-[10px] text-slate-400">Lv<input type="number" min={1} value={slot.level ?? 5} onChange={(e) => set({ level: parseInt(e.target.value, 10) || 1 })} className={`w-full ${inp}`} /></label>
        <select value={slot.modelAssetId ?? ''} onChange={(e) => set({ modelAssetId: e.target.value || undefined })} className={inp}>
          <option value="">(model: from yokai)</option>
          {modelGroups.map((g) => <optgroup key={g.cat} label={CAT_LABEL[g.cat] ?? g.cat}>{g.ids.map((id) => <option key={id} value={id}>{id}</option>)}</optgroup>)}
        </select>
        <select value={slot.animation ?? 'idle'} onChange={(e) => set({ animation: e.target.value })} className={inp}>
          {animOptions.map((an) => <option key={an} value={an}>{an}</option>)}
        </select>
        <select value={slot.aiProfileId ?? ''} onChange={(e) => set({ aiProfileId: e.target.value || undefined })} className={inp}>
          <option value="">(AI: default)</option>
          {AI_IDS.map((id) => <option key={id} value={id}>{id}</option>)}
        </select>
        <label className="flex items-center gap-1 text-[10px] text-slate-400">color<input type="color" value={slot.color ?? ACTIVITY_SLOT_COLOR[slot.role]} onChange={(e) => set({ color: e.target.value })} className="h-6 w-full rounded bg-slate-800" /></label>
      </div>
      {skillPool.length > 0 && (
        <div>
          <div className="mb-0.5 text-[10px] text-slate-400">skills</div>
          <div className="flex flex-wrap gap-1">
            {skillPool.map((sk) => {
              const on = (slot.skillIds ?? []).includes(sk);
              return <button key={sk} onClick={() => set({ skillIds: on ? (slot.skillIds ?? []).filter((x) => x !== sk) : [...(slot.skillIds ?? []), sk] })} className={`rounded px-1.5 py-0.5 text-[9px] ${on ? 'bg-teal-600/40 text-teal-100' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>{sk.replace('skill_', '')}</button>;
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// Phase 102 — participant rules + placeable participant slots (full per-slot properties).
export const ActivityParticipantEditor = ({ ea, onChange }: { ea: EditorActivity; onChange: (patch: Partial<EditorActivity>) => void }) => {
  const addParticipant = useEditorActivityStore((s) => s.addParticipant);
  const r = ea.participantRule ?? {};
  const set = (patch: Partial<EditorActivityParticipantRule>) => {
    const next = { ...r, ...patch };
    const def = { ...ea.def };
    if (patch.minPlayerYokai !== undefined) def.minParticipants = Math.max(1, patch.minPlayerYokai);
    if (patch.maxPlayerYokai !== undefined) def.maxParticipants = Math.max(1, patch.maxPlayerYokai);
    if (patch.allowedRoles !== undefined) def.allowedYokaiRoles = patch.allowedRoles;
    onChange({ participantRule: next, def });
  };
  const toggleRole = (role: YokaiRole) => {
    const cur = r.allowedRoles ?? [];
    set({ allowedRoles: cur.includes(role) ? cur.filter((x) => x !== role) : [...cur, role] });
  };
  const modelGroups = useMemo(() => {
    const byCat: Record<string, string[]> = {};
    for (const [id, a] of Object.entries(MODEL_ASSETS)) (byCat[a.category] ??= []).push(id);
    return MODEL_CATEGORY_ORDER.filter((c) => byCat[c]?.length).map((c) => ({ cat: c, ids: byCat[c].sort() }));
  }, []);

  return (
    <div className="space-y-3 text-xs">
      <p className="rounded border border-sky-700/30 bg-sky-950/20 px-2 py-1 text-[10px] text-sky-200">
        💡 Add participants below, set their yokai / level / model / animation / colour / AI / skills, and
        click <strong>📍 place</strong> to drag each one&apos;s position with the world gizmo (Arena view).
      </p>

      {/* Placed participant slots */}
      <section>
        <div className="mb-1 flex items-center gap-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300">Participants · {(ea.participants ?? []).length}</span>
          <div className="ml-auto flex gap-1">
            {ACTIVITY_SLOT_ROLES.map((role) => (
              <button key={role} onClick={() => addParticipant(role)} className="rounded border border-emerald-700/50 bg-emerald-700/20 px-1.5 py-0.5 text-[10px] text-emerald-100 hover:bg-emerald-700/30">+ {role}</button>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          {(ea.participants ?? []).map((slot, i) => <SlotRow key={slot.id} slot={slot} index={i} modelGroups={modelGroups} />)}
          {(ea.participants ?? []).length === 0 && <p className="text-[10px] text-slate-500">No placed participants — add one above.</p>}
        </div>
      </section>

      {/* General participant rules */}
      <section>
        <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">General rules</div>
        <div className="grid grid-cols-3 gap-2">
          <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">min player yokai<input type="number" min={1} value={r.minPlayerYokai ?? ea.def.minParticipants} onChange={(e) => set({ minPlayerYokai: parseInt(e.target.value, 10) || 1 })} className={inp} /></label>
          <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">max player yokai<input type="number" min={1} value={r.maxPlayerYokai ?? ea.def.maxParticipants} onChange={(e) => set({ maxPlayerYokai: parseInt(e.target.value, 10) || 1 })} className={inp} /></label>
          <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">required level<input type="number" min={1} value={r.requiredLevel ?? 1} onChange={(e) => set({ requiredLevel: parseInt(e.target.value, 10) || 1 })} className={inp} /></label>
        </div>
        <div className="mt-1">
          <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">allowed roles</div>
          <div className="flex flex-wrap gap-2">
            {ROLES.map((role) => (
              <label key={role} className="flex items-center gap-1 text-[10px] text-slate-300"><input type="checkbox" checked={(r.allowedRoles ?? []).includes(role)} onChange={() => toggleRole(role)} className="accent-teal-500" />{role}</label>
            ))}
          </div>
        </div>
        <div className="mt-1 grid grid-cols-2 gap-2">
          <YokaiMultiPicker label="NPC yokai pool" ids={r.npcYokaiIds ?? []} onChange={(v) => set({ npcYokaiIds: v })} />
          <YokaiMultiPicker label="Enemy yokai pool" ids={r.enemyYokaiIds ?? []} onChange={(v) => set({ enemyYokaiIds: v })} />
        </div>
      </section>
    </div>
  );
};
