import type { EditorActivity, EditorActivityParticipantRule } from '../../types/editorActivity';
import type { YokaiRole } from '../../types/yokai';
import { YOKAI_DEFINITIONS } from '../../data/yokaiDefinitions';

const inp = 'rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-100';
const ROLES: YokaiRole[] = ['attacker', 'guardian', 'scout', 'support'];
const YOKAI = YOKAI_DEFINITIONS.map((y) => ({ id: y.id, label: y.commonEnglishName }));

// Pick yokai ids from a dropdown → removable chips (selection-first, no typing).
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

// Phase 102 — participant rules (editor metadata; min/max/roles mirror into the def for runtime).
export const ActivityParticipantEditor = ({ ea, onChange }: { ea: EditorActivity; onChange: (patch: Partial<EditorActivity>) => void }) => {
  const r = ea.participantRule ?? {};
  const set = (patch: Partial<EditorActivityParticipantRule>) => {
    const next = { ...r, ...patch };
    // Mirror the runtime-relevant bits into the def so buildParticipants honours them.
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

  return (
    <div className="space-y-2 text-xs">
      <p className="rounded border border-sky-700/30 bg-sky-950/20 px-2 py-1 text-[10px] text-sky-200">
        💡 Spawn positions are placed &amp; dragged with the gizmo in the <strong>Arena</strong> tab
        (Start / Enemy Spawn / Wave Spawn points). Participants render as their yokai&apos;s 3D model in play.
      </p>
      <div className="grid grid-cols-3 gap-2">
        <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">min player yokai<input type="number" min={1} value={r.minPlayerYokai ?? ea.def.minParticipants} onChange={(e) => set({ minPlayerYokai: parseInt(e.target.value, 10) || 1 })} className={inp} /></label>
        <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">max player yokai<input type="number" min={1} value={r.maxPlayerYokai ?? ea.def.maxParticipants} onChange={(e) => set({ maxPlayerYokai: parseInt(e.target.value, 10) || 1 })} className={inp} /></label>
        <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">required level<input type="number" min={1} value={r.requiredLevel ?? 1} onChange={(e) => set({ requiredLevel: parseInt(e.target.value, 10) || 1 })} className={inp} /></label>
      </div>
      <div>
        <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">allowed roles</div>
        <div className="flex flex-wrap gap-2">
          {ROLES.map((role) => (
            <label key={role} className="flex items-center gap-1 text-[10px] text-slate-300"><input type="checkbox" checked={(r.allowedRoles ?? []).includes(role)} onChange={() => toggleRole(role)} className="accent-teal-500" />{role}</label>
          ))}
        </div>
      </div>
      <YokaiMultiPicker label="NPC yokai" ids={r.npcYokaiIds ?? []} onChange={(v) => set({ npcYokaiIds: v })} />
      <YokaiMultiPicker label="Enemy yokai" ids={r.enemyYokaiIds ?? []} onChange={(v) => set({ enemyYokaiIds: v })} />
    </div>
  );
};
