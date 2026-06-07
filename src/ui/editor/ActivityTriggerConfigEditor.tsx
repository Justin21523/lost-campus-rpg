import type { EditorTrigger, ActivityTriggerConfig } from '../../types/editorTrigger';
import { activityConfig } from '../../types/editorTrigger';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { ACTIVITY_DEFINITIONS } from '../../data/activities';
import { Field, Check, inp, csv, parseCsv } from './triggerEditorShared';

// Phase 100 — edits the nested activity config of an activity trigger.
export const ActivityTriggerConfigEditor = ({ trigger }: { trigger: EditorTrigger }) => {
  const updateTrigger = useEditorTriggerStore((s) => s.updateTrigger);
  const a = activityConfig(trigger);
  const set = (patch: Partial<ActivityTriggerConfig>) => updateTrigger(trigger.id, { activity: { ...a, ...patch } });

  return (
    <div className="grid grid-cols-2 gap-2 rounded border border-emerald-700/30 bg-emerald-950/20 p-2">
      <Field label="activityId">
        <select value={a.activityId ?? ''} onChange={(e) => set({ activityId: e.target.value || undefined })} className={inp}>
          <option value="">(choose)</option>
          {Object.values(ACTIVITY_DEFINITIONS).map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
        </select>
      </Field>
      <Field label="activityType"><input value={a.activityType ?? ''} onChange={(e) => set({ activityType: e.target.value || undefined })} placeholder="race / enemyRush / …" className={inp} /></Field>
      <Field label="activityArenaId"><input value={a.activityArenaId ?? ''} onChange={(e) => set({ activityArenaId: e.target.value || undefined })} className={inp} /></Field>
      <Field label="recommendedLevel"><input type="number" min={1} max={99} value={a.recommendedLevel ?? 5} onChange={(e) => set({ recommendedLevel: parseInt(e.target.value, 10) || 1 })} className={inp} /></Field>
      <Field label="rewardItemIds (,)"><input value={csv(a.rewardItemIds)} onChange={(e) => set({ rewardItemIds: parseCsv(e.target.value) })} className={inp} /></Field>
      <Check label="showPreviewBeforeStart" checked={a.showPreviewBeforeStart !== false} onChange={(v) => set({ showPreviewBeforeStart: v })} />
    </div>
  );
};
