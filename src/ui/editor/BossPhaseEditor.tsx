import type { EditorBossPhase, EditorEncounter } from '../../types/editorEncounter';
import { YOKAI_SKILL_DEFINITIONS } from '../../data/yokaiSkills';

const inp = 'rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-100';
const csv = (a?: string[]) => (a ?? []).join(', ');

// Phase 92 — edit an encounter's boss phases (hp threshold / name / unlocked skills / line / stat mods).
export const BossPhaseEditor = ({ enc, onChange }: { enc: EditorEncounter; onChange: (patch: Partial<EditorEncounter>) => void }) => {
  const phases = enc.bossPhases ?? [];
  const setPhases = (p: EditorBossPhase[]) => onChange({ bossPhases: p });
  const addPhase = () => setPhases([...phases, { hpThreshold: 0.5, phaseName: `Phase ${phases.length + 2}`, unlockedSkillIds: [] }]);
  const patchPhase = (i: number, patch: Partial<EditorBossPhase>) => setPhases(phases.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  const removePhase = (i: number) => setPhases(phases.filter((_, j) => j !== i));

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-slate-400">Boss phases (Phase 1 is 1.0; below are extra phases) · {phases.length}</span>
        <button onClick={addPhase} className="rounded border border-violet-600/50 bg-violet-600/20 px-2 py-0.5 text-[11px] text-violet-100 hover:bg-violet-600/30">+ Phase</button>
      </div>
      {phases.map((p, i) => (
        <div key={i} className="space-y-1 rounded bg-slate-900/60 p-1.5">
          <div className="flex items-center gap-1.5">
            <input value={p.phaseName} onChange={(e) => patchPhase(i, { phaseName: e.target.value })} placeholder="phase name" className={`flex-1 ${inp}`} />
            <label className="flex items-center gap-1 text-[10px] text-slate-400">hp≤<input type="number" min={0} max={1} step={0.05} value={p.hpThreshold} onChange={(e) => patchPhase(i, { hpThreshold: parseFloat(e.target.value) || 0 })} className={`w-16 ${inp}`} /></label>
            <button onClick={() => removePhase(i)} className="rounded px-1 text-[11px] text-red-300 hover:bg-red-700/30">✕</button>
          </div>
          <label className="flex items-center gap-1 text-[10px] text-slate-400">Unlock skill
            <select value="" onChange={(e) => { if (e.target.value) patchPhase(i, { unlockedSkillIds: [...new Set([...p.unlockedSkillIds, e.target.value])] }); }} className={`flex-1 ${inp}`}>
              <option value="">+ Add skill…</option>
              {YOKAI_SKILL_DEFINITIONS.map((sk) => <option key={sk.id} value={sk.id}>{sk.name}</option>)}
            </select>
          </label>
          {p.unlockedSkillIds.length > 0 && (
            <div className="flex flex-wrap gap-1 pl-1">
              {p.unlockedSkillIds.map((sid) => (
                <button key={sid} onClick={() => patchPhase(i, { unlockedSkillIds: p.unlockedSkillIds.filter((x) => x !== sid) })} className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 hover:bg-red-700/30">{sid} ✕</button>
              ))}
            </div>
          )}
          <input value={p.dialogueLine ?? ''} onChange={(e) => patchPhase(i, { dialogueLine: e.target.value || undefined })} placeholder="Line when entering this phase" className={`w-full ${inp}`} />
          <div className="flex items-center gap-2 text-[10px] text-slate-400">
            <label className="flex items-center gap-1">atk×<input type="number" min={0} step={0.05} value={p.statModifier?.attackMult ?? 1} onChange={(e) => patchPhase(i, { statModifier: { ...p.statModifier, attackMult: parseFloat(e.target.value) || 1 } })} className={`w-14 ${inp}`} /></label>
            <label className="flex items-center gap-1">def×<input type="number" min={0} step={0.05} value={p.statModifier?.defenseMult ?? 1} onChange={(e) => patchPhase(i, { statModifier: { ...p.statModifier, defenseMult: parseFloat(e.target.value) || 1 } })} className={`w-14 ${inp}`} /></label>
          </div>
        </div>
      ))}
      <p className="text-[10px] text-slate-500">One enemy slot must be set as Boss for phases to apply in battle. Skill csv:{csv(phases[0]?.unlockedSkillIds)}</p>
    </div>
  );
};
