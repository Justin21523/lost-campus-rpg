import type { EditorTrigger, GateStyle, TravelGateConfig } from '../../types/editorTrigger';
import { gateConfig } from '../../types/editorTrigger';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { Field, Check, inp, lbl, useAreaIds, useQuestIds } from './triggerEditorShared';

const GATE_STYLES: GateStyle[] = ['portal', 'door', 'stairs', 'arch', 'plain'];

// Phase 100 — edits the nested travelGate config of a travel/zone gate.
export const TravelGateConfigEditor = ({ trigger }: { trigger: EditorTrigger }) => {
  const updateTrigger = useEditorTriggerStore((s) => s.updateTrigger);
  const areaIds = useAreaIds();
  const questIds = useQuestIds();
  const g = gateConfig(trigger);
  const set = (patch: Partial<TravelGateConfig>) => updateTrigger(trigger.id, { travelGate: { ...g, ...patch } });

  return (
    <div className="grid grid-cols-2 gap-2 rounded border border-blue-700/30 bg-blue-950/20 p-2">
      <Field label="targetAreaId">
        <select value={g.targetAreaId ?? ''} onChange={(e) => set({ targetAreaId: e.target.value || undefined })} className={inp}>
          <option value="">(choose area)</option>
          {areaIds.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
      </Field>
      <Field label="targetSpawnPointId"><input value={g.targetSpawnPointId ?? ''} onChange={(e) => set({ targetSpawnPointId: e.target.value || undefined })} className={inp} /></Field>
      <Field label="label"><input value={g.label ?? ''} onChange={(e) => set({ label: e.target.value || undefined })} className={inp} /></Field>
      <Field label="gateStyle">
        <select value={g.gateStyle ?? 'portal'} onChange={(e) => set({ gateStyle: e.target.value as GateStyle })} className={inp}>
          {GATE_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </Field>

      <Check label="isLocked" checked={!!g.isLocked} onChange={(v) => set({ isLocked: v })} />
      {g.isLocked && (<>
        <Field label="lockedMessage"><input value={g.lockedMessage ?? ''} onChange={(e) => set({ lockedMessage: e.target.value || undefined })} className={inp} /></Field>
        <Field label="unlockQuestId">
          <select value={g.unlockQuestId ?? ''} onChange={(e) => set({ unlockQuestId: e.target.value || undefined })} className={inp}>
            <option value="">(none)</option>
            {questIds.map((q) => <option key={q} value={q}>{q}</option>)}
          </select>
        </Field>
        <Field label="unlockWorldFlag"><input value={g.unlockWorldFlag ?? ''} onChange={(e) => set({ unlockWorldFlag: e.target.value || undefined })} className={inp} /></Field>
      </>)}
      <Check label="showOnMap" checked={g.showOnMap !== false} onChange={(v) => set({ showOnMap: v })} />

      {/* Phase 101 — toll: spend an item to pass */}
      <Field label="costItemId (toll)"><input value={g.costItemId ?? ''} onChange={(e) => set({ costItemId: e.target.value || undefined })} className={inp} /></Field>
      <Field label="costQuantity"><input type="number" min={1} value={g.costQuantity ?? 1} onChange={(e) => set({ costQuantity: parseInt(e.target.value, 10) || 1 })} className={inp} /></Field>
      <Field label="confirmPrompt"><input value={g.confirmPrompt ?? ''} onChange={(e) => set({ confirmPrompt: e.target.value || undefined })} className={`col-span-2 ${inp}`} /></Field>

      <div className="col-span-2">
        <div className={lbl}>targetPosition (optional — overrides area spawn)</div>
        <div className="flex gap-1">
          {([0, 1, 2] as const).map((i) => (
            <input key={i} type="number" step={0.5} value={g.targetPosition?.[i] ?? ''} placeholder={['x', 'y', 'z'][i]}
              onChange={(e) => {
                const cur = g.targetPosition ?? [0, 0, 0];
                const next = [...cur] as [number, number, number];
                next[i] = parseFloat(e.target.value) || 0;
                set({ targetPosition: e.target.value === '' && !g.targetPosition ? undefined : next });
              }} className={inp} />
          ))}
        </div>
      </div>
    </div>
  );
};
