import type { ActivityReward, ActivityRewardType } from '../../types/activity';
import type { EditorActivity } from '../../types/editorActivity';

const REWARD_TYPES: ActivityRewardType[] = ['item', 'exp', 'friendshipExp', 'yokaiExp', 'unlockFlag'];
const inp = 'rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-100';

// Phase 102 — activity rewards (split from the objective editor). Keeps def.rewardIds in sync.
export const ActivityRewardEditor = ({ ea, onChange }: { ea: EditorActivity; onChange: (patch: Partial<EditorActivity>) => void }) => {
  const setRewards = (rewards: ActivityReward[]) => onChange({ rewards, def: { ...ea.def, rewardIds: rewards.map((r) => r.id) } });
  const addRw = () => setRewards([...ea.rewards, { id: `rw_${Date.now().toString(36)}`, rewardType: 'exp', exp: 30, quantity: 1 }]);
  const patchRw = (i: number, p: Partial<ActivityReward>) => setRewards(ea.rewards.map((r, j) => (j === i ? { ...r, ...p } : r)));

  return (
    <div className="space-y-2 text-xs">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300">Rewards · {ea.rewards.length}</span>
        <button onClick={addRw} className="rounded border border-emerald-700/50 bg-emerald-700/20 px-2 py-0.5 text-[11px] text-emerald-100 hover:bg-emerald-700/30">+ Reward</button>
      </div>
      {ea.rewards.map((r, i) => (
        <div key={r.id} className="flex flex-wrap items-center gap-1 rounded bg-slate-900/60 p-1.5">
          <select value={r.rewardType} onChange={(e) => patchRw(i, { rewardType: e.target.value as ActivityRewardType })} className={inp}>{REWARD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select>
          {r.rewardType === 'item' && <input value={r.itemId ?? ''} onChange={(e) => patchRw(i, { itemId: e.target.value })} placeholder="itemId" className={`w-28 ${inp}`} />}
          {r.rewardType === 'exp' && <label className="flex items-center gap-1 text-[10px] text-slate-400">exp<input type="number" value={r.exp ?? 0} onChange={(e) => patchRw(i, { exp: parseInt(e.target.value, 10) || 0 })} className={`w-16 ${inp}`} /></label>}
          {r.rewardType === 'friendshipExp' && <label className="flex items-center gap-1 text-[10px] text-slate-400">frd<input type="number" value={r.friendshipExp ?? 0} onChange={(e) => patchRw(i, { friendshipExp: parseInt(e.target.value, 10) || 0 })} className={`w-16 ${inp}`} /></label>}
          {r.rewardType === 'unlockFlag' && <input value={r.unlockFlag ?? ''} onChange={(e) => patchRw(i, { unlockFlag: e.target.value })} placeholder="flag" className={`w-28 ${inp}`} />}
          <label className="flex items-center gap-1 text-[10px] text-slate-400">qty<input type="number" value={r.quantity} onChange={(e) => patchRw(i, { quantity: parseInt(e.target.value, 10) || 1 })} className={`w-12 ${inp}`} /></label>
          <button onClick={() => setRewards(ea.rewards.filter((_, j) => j !== i))} className="ml-auto rounded px-1 text-[11px] text-red-300 hover:bg-red-700/30">✕</button>
        </div>
      ))}
    </div>
  );
};
