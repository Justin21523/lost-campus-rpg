import type { ActivityObjective, ActivityObjectiveType } from '../../types/activity';
import type { EditorActivity } from '../../types/editorActivity';

const OBJ_TYPES: ActivityObjectiveType[] = ['reachFinishLine', 'completeCheckpoints', 'defeatEnemies', 'collectItems', 'protectTarget', 'surviveTime', 'findTarget', 'solvePuzzle', 'scorePoints'];
const inp = 'rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-100';

// Phase 93 / Phase 102 — edit an activity's objectives (rewards moved to ActivityRewardEditor).
// Keeps def.objectiveIds in sync so the runtime resolves them.
export const ActivityObjectiveEditor = ({ ea, onChange }: { ea: EditorActivity; onChange: (patch: Partial<EditorActivity>) => void }) => {
  const setObjectives = (objectives: ActivityObjective[]) => onChange({ objectives, def: { ...ea.def, objectiveIds: objectives.map((o) => o.id) } });
  const addObj = () => setObjectives([...ea.objectives, { id: `obj_${Date.now().toString(36)}`, objectiveType: 'surviveTime', description: '', targetValue: 1, currentValue: 0, isCompleted: false }]);
  const patchObj = (i: number, p: Partial<ActivityObjective>) => setObjectives(ea.objectives.map((o, j) => (j === i ? { ...o, ...p } : o)));

  return (
    <div className="space-y-2 text-xs">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300">Objectives · {ea.objectives.length}</span>
        <button onClick={addObj} className="rounded border border-violet-600/50 bg-violet-600/20 px-2 py-0.5 text-[11px] text-violet-100 hover:bg-violet-600/30">+ Objective</button>
      </div>
      {ea.objectives.map((o, i) => (
        <div key={o.id} className="space-y-1 rounded bg-slate-900/60 p-1.5">
          <div className="flex items-center gap-1">
            <select value={o.objectiveType} onChange={(e) => patchObj(i, { objectiveType: e.target.value as ActivityObjectiveType })} className={inp}>{OBJ_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select>
            <label className="flex items-center gap-1 text-[10px] text-slate-400">target<input type="number" value={o.targetValue} onChange={(e) => patchObj(i, { targetValue: parseInt(e.target.value, 10) || 0 })} className={`w-14 ${inp}`} /></label>
            <label className="flex items-center gap-1 text-[10px] text-slate-400">time(s)<input type="number" min={0} value={o.timeLimitSeconds ?? 0} onChange={(e) => patchObj(i, { timeLimitSeconds: parseInt(e.target.value, 10) || 0 })} className={`w-14 ${inp}`} /></label>
            <button onClick={() => setObjectives(ea.objectives.filter((_, j) => j !== i))} className="ml-auto rounded px-1 text-[11px] text-red-300 hover:bg-red-700/30">✕</button>
          </div>
          <input value={o.description} onChange={(e) => patchObj(i, { description: e.target.value })} placeholder="description (optional)" className={`w-full ${inp}`} />
        </div>
      ))}
    </div>
  );
};
