import type { EditorReward, EditorRewardType } from '../../types/editorQuest';
import { EDITOR_REWARD_TYPES } from '../../types/editorQuest';
import { useEditorQuestStore } from '../../stores/editorQuestStore';
import { Field, inp } from './triggerEditorShared';

// Which reward types take a target id (item/yokai/area/quest/flag/activity).
const REWARD_TARGET_LABEL: Partial<Record<EditorRewardType, string>> = {
  item: 'itemId', yokaiExp: 'yokaiId', friendshipExp: 'yokaiId', unlockArea: 'areaId',
  unlockQuest: 'questId', worldFlag: 'flag', codexEntry: 'yokaiId', activityUnlock: 'activityId',
};

// Phase 101 — edit one quest reward: type + amount + (optional) target.
export const QuestRewardEditor = ({ questId, reward }: { questId: string; reward: EditorReward }) => {
  const update = useEditorQuestStore((s) => s.updateReward);
  const remove = useEditorQuestStore((s) => s.removeReward);
  const set = (patch: Partial<EditorReward>) => update(questId, reward.id, patch);
  const targetLabel = REWARD_TARGET_LABEL[reward.type];

  return (
    <div className="flex items-end gap-2 rounded border border-slate-700/60 bg-slate-900/50 p-2">
      <Field label="type">
        <select value={reward.type} onChange={(e) => set({ type: e.target.value as EditorRewardType })} className={inp}>
          {EDITOR_REWARD_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </Field>
      <Field label="amount"><input type="number" min={0} value={reward.amount ?? 0} onChange={(e) => set({ amount: parseInt(e.target.value, 10) || 0 })} className={inp} /></Field>
      {targetLabel ? (
        <Field label={targetLabel}><input value={reward.targetId ?? ''} onChange={(e) => set({ targetId: e.target.value || undefined })} className={inp} /></Field>
      ) : <div className="flex-1" />}
      <button onClick={() => remove(questId, reward.id)} className="mb-0.5 shrink-0 rounded px-1.5 py-1 text-xs text-red-300 hover:bg-red-700/30">🗑</button>
    </div>
  );
};
