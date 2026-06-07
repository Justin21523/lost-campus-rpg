import type { ActivityObjective, ActivityObjectiveType, ActivityReward, ActivityRewardType } from '../../types/activity';
import type { EditorActivity } from '../../types/editorActivity';

const OBJ_TYPES: ActivityObjectiveType[] = ['reachFinishLine', 'defeatEnemies', 'collectItems', 'protectTarget', 'surviveTime', 'findTarget', 'completeCheckpoints', 'solvePuzzle'];
const REWARD_TYPES: ActivityRewardType[] = ['item', 'exp', 'friendshipExp', 'yokaiExp', 'unlockFlag'];
const inp = 'rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-100';

// Phase 93 — edit an activity's objectives + rewards. Keeps def.objectiveIds / def.rewardIds
// in sync with the lists so the runtime resolves them.
export const ActivityObjectiveEditor = ({ ea, onChange }: { ea: EditorActivity; onChange: (patch: Partial<EditorActivity>) => void }) => {
  const setObjectives = (objectives: ActivityObjective[]) => onChange({ objectives, def: { ...ea.def, objectiveIds: objectives.map((o) => o.id) } });
  const setRewards = (rewards: ActivityReward[]) => onChange({ rewards, def: { ...ea.def, rewardIds: rewards.map((r) => r.id) } });

  const addObj = () => setObjectives([...ea.objectives, { id: `obj_${Date.now().toString(36)}`, objectiveType: 'surviveTime', description: '', targetValue: 1, currentValue: 0, isCompleted: false }]);
  const patchObj = (i: number, p: Partial<ActivityObjective>) => setObjectives(ea.objectives.map((o, j) => (j === i ? { ...o, ...p } : o)));
  const addRw = () => setRewards([...ea.rewards, { id: `rw_${Date.now().toString(36)}`, rewardType: 'exp', exp: 30, quantity: 1 }]);
  const patchRw = (i: number, p: Partial<ActivityReward>) => setRewards(ea.rewards.map((r, j) => (j === i ? { ...r, ...p } : r)));

  return (
    <div className="space-y-3 text-xs">
      <section>
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300">Objectives · {ea.objectives.length}</span>
          <button onClick={addObj} className="rounded border border-violet-600/50 bg-violet-600/20 px-2 py-0.5 text-[11px] text-violet-100 hover:bg-violet-600/30">+ Objective</button>
        </div>
        {ea.objectives.map((o, i) => (
          <div key={o.id} className="mb-1 space-y-1 rounded bg-slate-900/60 p-1.5">
            <div className="flex items-center gap-1">
              <select value={o.objectiveType} onChange={(e) => patchObj(i, { objectiveType: e.target.value as ActivityObjectiveType })} className={`${inp}`}>{OBJ_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select>
              <label className="flex items-center gap-1 text-[10px] text-slate-400">target<input type="number" value={o.targetValue} onChange={(e) => patchObj(i, { targetValue: parseInt(e.target.value, 10) || 0 })} className={`w-14 ${inp}`} /></label>
              <button onClick={() => setObjectives(ea.objectives.filter((_, j) => j !== i))} className="ml-auto rounded px-1 text-[11px] text-red-300 hover:bg-red-700/30">✕</button>
            </div>
            <input value={o.description} onChange={(e) => patchObj(i, { description: e.target.value })} placeholder="description" className={`w-full ${inp}`} />
          </div>
        ))}
      </section>

      <section>
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300">Rewards · {ea.rewards.length}</span>
          <button onClick={addRw} className="rounded border border-emerald-700/50 bg-emerald-700/20 px-2 py-0.5 text-[11px] text-emerald-100 hover:bg-emerald-700/30">+ Reward</button>
        </div>
        {ea.rewards.map((r, i) => (
          <div key={r.id} className="mb-1 flex flex-wrap items-center gap-1 rounded bg-slate-900/60 p-1.5">
            <select value={r.rewardType} onChange={(e) => patchRw(i, { rewardType: e.target.value as ActivityRewardType })} className={inp}>{REWARD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select>
            {r.rewardType === 'item' && <input value={r.itemId ?? ''} onChange={(e) => patchRw(i, { itemId: e.target.value })} placeholder="itemId" className={`w-28 ${inp}`} />}
            {r.rewardType === 'exp' && <label className="flex items-center gap-1 text-[10px] text-slate-400">exp<input type="number" value={r.exp ?? 0} onChange={(e) => patchRw(i, { exp: parseInt(e.target.value, 10) || 0 })} className={`w-16 ${inp}`} /></label>}
            {r.rewardType === 'friendshipExp' && <label className="flex items-center gap-1 text-[10px] text-slate-400">frd<input type="number" value={r.friendshipExp ?? 0} onChange={(e) => patchRw(i, { friendshipExp: parseInt(e.target.value, 10) || 0 })} className={`w-16 ${inp}`} /></label>}
            {r.rewardType === 'unlockFlag' && <input value={r.unlockFlag ?? ''} onChange={(e) => patchRw(i, { unlockFlag: e.target.value })} placeholder="flag" className={`w-28 ${inp}`} />}
            <label className="flex items-center gap-1 text-[10px] text-slate-400">qty<input type="number" value={r.quantity} onChange={(e) => patchRw(i, { quantity: parseInt(e.target.value, 10) || 1 })} className={`w-12 ${inp}`} /></label>
            <button onClick={() => setRewards(ea.rewards.filter((_, j) => j !== i))} className="ml-auto rounded px-1 text-[11px] text-red-300 hover:bg-red-700/30">✕</button>
          </div>
        ))}
      </section>
    </div>
  );
};
