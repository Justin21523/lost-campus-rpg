import type { EditorTrigger, ExplorationPointConfig } from '../../types/editorTrigger';
import { explorationConfig } from '../../types/editorTrigger';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { Field, Check, inp, csv, parseCsv } from './triggerEditorShared';

// Phase 100 — edits the nested exploration config of an exploration point.
export const ExplorationPointConfigEditor = ({ trigger }: { trigger: EditorTrigger }) => {
  const updateTrigger = useEditorTriggerStore((s) => s.updateTrigger);
  const ex = explorationConfig(trigger);
  const set = (patch: Partial<ExplorationPointConfig>) => updateTrigger(trigger.id, { exploration: { ...ex, ...patch } });

  return (
    <div className="grid grid-cols-2 gap-2 rounded border border-amber-700/30 bg-amber-950/20 p-2">
      <Field label="discoveryText"><input value={ex.discoveryText ?? ''} onChange={(e) => set({ discoveryText: e.target.value || undefined })} className={`col-span-2 ${inp}`} /></Field>
      <Field label="rewardItemIds (,)"><input value={csv(ex.rewardItemIds)} onChange={(e) => set({ rewardItemIds: parseCsv(e.target.value) })} className={inp} /></Field>
      <Field label="relatedYokaiIds (,)"><input value={csv(ex.relatedYokaiIds)} onChange={(e) => set({ relatedYokaiIds: parseCsv(e.target.value) })} className={inp} /></Field>
      <Field label="relatedQuestIds (,)"><input value={csv(ex.relatedQuestIds)} onChange={(e) => set({ relatedQuestIds: parseCsv(e.target.value) })} className={inp} /></Field>
      <Field label="possibleEventIds (,)"><input value={csv(ex.possibleEventIds)} onChange={(e) => set({ possibleEventIds: parseCsv(e.target.value) })} className={inp} /></Field>
      {/* Phase 101 — extra discovery grants */}
      <Field label="expReward"><input type="number" min={0} value={ex.expReward ?? 0} onChange={(e) => set({ expReward: parseInt(e.target.value, 10) || 0 })} className={inp} /></Field>
      <Field label="friendshipYokaiId"><input value={ex.friendshipYokaiId ?? ''} onChange={(e) => set({ friendshipYokaiId: e.target.value || undefined })} className={inp} /></Field>
      <Field label="friendshipAmount"><input type="number" min={0} value={ex.friendshipAmount ?? 0} onChange={(e) => set({ friendshipAmount: parseInt(e.target.value, 10) || 0 })} className={inp} /></Field>
      <Field label="setWorldFlags (,)"><input value={csv(ex.setWorldFlags)} onChange={(e) => set({ setWorldFlags: parseCsv(e.target.value) })} className={inp} /></Field>
      <Check label="consumeOnUse (fire once then disable)" checked={!!ex.consumeOnUse} onChange={(v) => set({ consumeOnUse: v })} />
    </div>
  );
};
