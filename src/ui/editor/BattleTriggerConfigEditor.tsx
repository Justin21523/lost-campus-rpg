import type { EditorTrigger, BattleTriggerConfig } from '../../types/editorTrigger';
import { battleConfig } from '../../types/editorTrigger';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { YOKAI_DEFINITIONS } from '../../data/yokaiDefinitions';
import { Field, Check, inp, csv, parseCsv } from './triggerEditorShared';

// Phase 100 — edits the nested battle config of a battle / boss trigger.
export const BattleTriggerConfigEditor = ({ trigger }: { trigger: EditorTrigger }) => {
  const updateTrigger = useEditorTriggerStore((s) => s.updateTrigger);
  const b = battleConfig(trigger);
  const set = (patch: Partial<BattleTriggerConfig>) => updateTrigger(trigger.id, { battle: { ...b, ...patch } });

  return (
    <div className="grid grid-cols-2 gap-2 rounded border border-red-700/30 bg-red-950/20 p-2">
      <Field label="encounterId (enemy yokai)">
        <select value={b.encounterId ?? ''} onChange={(e) => set({ encounterId: e.target.value || undefined })} className={inp}>
          <option value="">(choose)</option>
          {YOKAI_DEFINITIONS.map((y) => <option key={y.id} value={y.id}>{y.commonEnglishName}</option>)}
        </select>
      </Field>
      <Field label="recommendedLevel"><input type="number" min={1} max={99} value={b.recommendedLevel ?? 5} onChange={(e) => set({ recommendedLevel: parseInt(e.target.value, 10) || 1 })} className={inp} /></Field>
      <Field label="enemyYokaiIds (, — fallback)"><input value={csv(b.enemyYokaiIds)} onChange={(e) => set({ enemyYokaiIds: parseCsv(e.target.value) })} className={`col-span-2 ${inp}`} /></Field>
      <Field label="battleIntroDialogueId"><input value={b.battleIntroDialogueId ?? ''} onChange={(e) => set({ battleIntroDialogueId: e.target.value || undefined })} className={inp} /></Field>
      <Field label="victoryWorldFlag"><input value={b.victoryWorldFlag ?? ''} onChange={(e) => set({ victoryWorldFlag: e.target.value || undefined })} className={inp} /></Field>
      <Check label="canRepeat" checked={b.canRepeat !== false} onChange={(v) => set({ canRepeat: v })} />
      <Check label="ambush (enemy first turn)" checked={!!b.ambush} onChange={(v) => set({ ambush: v })} />
    </div>
  );
};
