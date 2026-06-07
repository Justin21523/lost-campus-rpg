import { useMemo, useState } from 'react';
import type { EditorTrigger, EditorTriggerType } from '../../types/editorTrigger';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { useUiStore } from '../../stores/uiStore';
import { useQuestStore } from '../../stores/questStore';
import { evaluateTrigger } from '../../game/editor/evaluateTrigger';
import { fireEditorTrigger } from '../../game/editor/fireEditorTrigger';
import { SEED_AREAS } from '../../data/areas';
import { getGeneratedAreas } from '../../game/generation/runtime/generatedRuntime';
import { YOKAI_DEFINITIONS } from '../../data/yokaiDefinitions';
import { ACTIVITY_DEFINITIONS } from '../../data/activities';
import { RANDOM_EVENT_RULES } from '../../data/randomEvents';

const TRIGGER_TYPES: EditorTriggerType[] = [
  'interactionPoint', 'explorationPoint', 'travelGate', 'zoneGate',
  'randomEventTrigger', 'activityTrigger', 'battleTrigger', 'bossGate', 'hiddenYokaiTrigger', 'questBoard',
];

const inp = 'w-full rounded bg-slate-800 px-2 py-1 text-xs text-slate-100';
const lbl = 'text-[10px] font-semibold uppercase tracking-wide text-slate-400';
const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="flex flex-col gap-0.5"><span className={lbl}>{label}</span>{children}</label>
);

const csv = (a?: string[]) => (a ?? []).join(', ');
const parseCsv = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

export const TriggerInspector = ({ trigger }: { trigger: EditorTrigger }) => {
  const updateTrigger = useEditorTriggerStore((s) => s.updateTrigger);
  const removeTrigger = useEditorTriggerStore((s) => s.removeTrigger);
  const moveToFocus = useEditorTriggerStore((s) => s.moveToFocus);
  const closeHub = useUiStore((s) => s.toggleEditorHub);
  const quests = useQuestStore((s) => s.quests);
  const [msg, setMsg] = useState<string | null>(null);

  const t = trigger;
  const set = (patch: Partial<EditorTrigger>) => updateTrigger(t.id, patch);
  const ev = evaluateTrigger(t);
  const isGate = t.triggerType === 'travelGate' || t.triggerType === 'zoneGate';
  const isCombat = t.triggerType === 'battleTrigger' || t.triggerType === 'bossGate';

  const areas = useMemo(() => [...SEED_AREAS, ...getGeneratedAreas()], []);
  const questIds = useMemo(() => Object.keys(quests), [quests]);

  const testLabel = isGate ? 'Test Travel' : t.triggerType === 'randomEventTrigger' ? 'Test Event' : 'Test Interaction';
  const runTest = () => {
    const r = fireEditorTrigger(t, { test: true });
    if (isGate && r.ok) closeHub();
    else if (isCombat && r.ok) closeHub();
    else setMsg(`${r.ok ? '✅' : '❌'} ${r.message}`);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="truncate text-sm font-bold text-sky-100">{t.triggerType}</h3>
        <button onClick={() => removeTrigger(t.id)} className="rounded border border-red-700/50 bg-red-700/15 px-2 py-1 text-xs text-red-200 hover:bg-red-700/25">🗑 Remove</button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Field label="triggerType">
          <select value={t.triggerType} onChange={(e) => set({ triggerType: e.target.value as EditorTriggerType })} className={inp}>
            {TRIGGER_TYPES.map((tt) => <option key={tt} value={tt}>{tt}</option>)}
          </select>
        </Field>
        <Field label="zoneId"><input value={t.zoneId} disabled className={`${inp} opacity-60`} /></Field>
        <Field label="interactionLabel"><input value={t.interactionLabel} onChange={(e) => set({ interactionLabel: e.target.value })} className={inp} /></Field>
        <Field label="color"><input type="color" value={t.color ?? '#38bdf8'} onChange={(e) => set({ color: e.target.value })} className="h-7 w-full rounded bg-slate-800" /></Field>

        {isGate && (
          <Field label="targetAreaId">
            <select value={t.targetAreaId ?? ''} onChange={(e) => set({ targetAreaId: e.target.value || undefined })} className={inp}>
              <option value="">(choose area)</option>
              {areas.map((a) => <option key={a.id} value={a.id}>{a.id}</option>)}
            </select>
          </Field>
        )}
        {isCombat && (<>
          <Field label="encounterId (yokai)">
            <select value={t.encounterId ?? ''} onChange={(e) => set({ encounterId: e.target.value || undefined })} className={inp}>
              <option value="">(choose)</option>
              {YOKAI_DEFINITIONS.map((y) => <option key={y.id} value={y.id}>{y.commonEnglishName}</option>)}
            </select>
          </Field>
          <Field label="level"><input type="number" min={1} max={99} value={t.level ?? 5} onChange={(e) => set({ level: parseInt(e.target.value, 10) || 1 })} className={inp} /></Field>
        </>)}
        {t.triggerType === 'activityTrigger' && (
          <Field label="activityId">
            <select value={t.activityId ?? ''} onChange={(e) => set({ activityId: e.target.value || undefined })} className={inp}>
              <option value="">(choose)</option>
              {Object.values(ACTIVITY_DEFINITIONS).map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
            </select>
          </Field>
        )}
        {t.triggerType === 'randomEventTrigger' && (
          <Field label="eventPoolIds (,)">
            <input value={csv(t.eventPoolIds)} onChange={(e) => set({ eventPoolIds: parseCsv(e.target.value) })} placeholder={RANDOM_EVENT_RULES[0]?.id} className={inp} />
          </Field>
        )}
        {t.triggerType === 'hiddenYokaiTrigger' && (
          <Field label="yokaiId">
            <select value={t.yokaiId ?? ''} onChange={(e) => set({ yokaiId: e.target.value || undefined })} className={inp}>
              <option value="">(choose)</option>
              {YOKAI_DEFINITIONS.map((y) => <option key={y.id} value={y.id}>{y.commonEnglishName}</option>)}
            </select>
          </Field>
        )}
        {(t.triggerType === 'interactionPoint' || t.triggerType === 'explorationPoint') && (
          <Field label="discoveryText"><input value={t.discoveryText ?? ''} onChange={(e) => set({ discoveryText: e.target.value })} className={inp} /></Field>
        )}

        <Field label="requiredQuestId">
          <select value={t.requiredQuestId ?? ''} onChange={(e) => set({ requiredQuestId: e.target.value || undefined })} className={inp}>
            <option value="">(none)</option>
            {questIds.map((q) => <option key={q} value={q}>{q}</option>)}
          </select>
        </Field>
        <Field label="requiredItemId"><input value={t.requiredItemId ?? ''} onChange={(e) => set({ requiredItemId: e.target.value || undefined })} className={inp} /></Field>
        <Field label="requiredWorldFlag"><input value={t.requiredWorldFlag ?? ''} onChange={(e) => set({ requiredWorldFlag: e.target.value || undefined })} className={inp} /></Field>
        <Field label="cooldownSeconds"><input type="number" min={0} value={t.cooldownSeconds ?? 0} onChange={(e) => set({ cooldownSeconds: parseInt(e.target.value, 10) || 0 })} className={inp} /></Field>
        <label className="col-span-2 flex items-center gap-1.5 text-xs text-slate-400">
          <input type="checkbox" checked={!!t.onceOnly} onChange={(e) => set({ onceOnly: e.target.checked })} className="accent-sky-500" /> onceOnly (fires once)
        </label>
      </div>

      {/* position + size */}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <div className="mb-0.5 flex items-center gap-1"><span className={lbl}>position</span><button onClick={() => moveToFocus(t.id)} title="Move to camera focus" className="rounded px-1 text-[10px] text-slate-400 hover:bg-slate-800">📍</button></div>
          <div className="flex gap-1">
            {(['x', 'y', 'z'] as const).map((axis, i) => (
              <input key={axis} type="number" step={0.5} value={t.position[i]} onChange={(e) => { const p = [...t.position] as [number, number, number]; p[i] = parseFloat(e.target.value) || 0; set({ position: p }); }} className={inp} />
            ))}
          </div>
        </div>
        <div>
          <div className={`mb-0.5 ${lbl}`}>size</div>
          <div className="flex gap-1">
            {([0, 1, 2] as const).map((i) => (
              <input key={i} type="number" step={0.5} min={0.5} value={t.size[i]} onChange={(e) => { const s = [...t.size] as [number, number, number]; s[i] = parseFloat(e.target.value) || 0.5; set({ size: s }); }} className={inp} />
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded bg-slate-900/60 px-2 py-1.5 text-[11px]">
        <span className={ev.active ? 'text-emerald-300' : 'text-amber-300'}>{ev.active ? '✓ Can fire' : `✗ ${ev.reasons.join(', ')}`}</span>
        <button onClick={runTest} className="ml-auto rounded border border-violet-600/50 bg-violet-600/25 px-2 py-1 font-semibold text-violet-100 hover:bg-violet-600/35">▶ {testLabel}</button>
      </div>
      {msg && <p className="rounded bg-slate-900/60 px-2 py-1 text-[11px] text-slate-300">{msg}</p>}
    </div>
  );
};
