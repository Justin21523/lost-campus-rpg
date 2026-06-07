import type { EditorEncounter, EditorEnemySlot } from '../../types/editorEncounter';
import { YOKAI_DEFINITIONS } from '../../data/yokaiDefinitions';

const AI_PROFILE_IDS = ['standard', 'aggressive', 'defensive', 'boss_p1', 'boss_p2', 'boss_p3'];
const inp = 'rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-100';

// Phase 92 — edit an encounter's enemy team (per-slot yokai / level / AI / boss).
export const BattleTeamEditor = ({ enc, onChange }: { enc: EditorEncounter; onChange: (patch: Partial<EditorEncounter>) => void }) => {
  const setTeam = (team: EditorEnemySlot[]) => onChange({ enemyTeam: team });
  const addSlot = () => setTeam([...enc.enemyTeam, { yokaiId: YOKAI_DEFINITIONS[0]?.id ?? '', level: enc.recommendedLevel, slotId: enc.enemyTeam.length }]);
  const patchSlot = (i: number, patch: Partial<EditorEnemySlot>) => setTeam(enc.enemyTeam.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const removeSlot = (i: number) => setTeam(enc.enemyTeam.filter((_, j) => j !== i).map((s, j) => ({ ...s, slotId: j })));

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-slate-400">Enemy yokai · {enc.enemyTeam.length}</span>
        <button onClick={addSlot} className="rounded border border-emerald-700/50 bg-emerald-700/20 px-2 py-0.5 text-[11px] text-emerald-100 hover:bg-emerald-700/30">+ Enemy</button>
      </div>
      {enc.enemyTeam.map((s, i) => (
        <div key={i} className="space-y-1 rounded bg-slate-900/60 p-1.5">
          <div className="flex items-center gap-1">
            <span className="w-6 shrink-0 text-[10px] text-slate-500">#{i}</span>
            <select value={s.yokaiId} onChange={(e) => patchSlot(i, { yokaiId: e.target.value })} className={`flex-1 ${inp}`}>
              {YOKAI_DEFINITIONS.map((y) => <option key={y.id} value={y.id}>{y.commonEnglishName}</option>)}
            </select>
            <button onClick={() => removeSlot(i)} className="rounded px-1 text-[11px] text-red-300 hover:bg-red-700/30">✕</button>
          </div>
          <div className="flex items-center gap-1.5 pl-6 text-[10px] text-slate-400">
            <label className="flex items-center gap-1">Lv<input type="number" min={1} max={99} value={s.level} onChange={(e) => patchSlot(i, { level: parseInt(e.target.value, 10) || 1 })} className={`w-14 ${inp}`} /></label>
            <label className="flex items-center gap-1">AI
              <select value={s.behaviorProfileId ?? ''} onChange={(e) => patchSlot(i, { behaviorProfileId: e.target.value || undefined })} className={inp}>
                <option value="">(auto)</option>
                {AI_PROFILE_IDS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-1"><input type="checkbox" checked={!!s.isBoss} onChange={(e) => patchSlot(i, { isBoss: e.target.checked })} className="accent-red-500" />Boss</label>
          </div>
        </div>
      ))}
      {enc.enemyTeam.length === 0 && <p className="text-[11px] text-slate-500">No enemies yet — press + Enemy.</p>}
    </div>
  );
};
