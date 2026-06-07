import { useState } from 'react';
import type { ActivityDefinition } from '../../types/activity';
import type { EditorActivity } from '../../types/editorActivity';
import { ACTIVITY_TYPE_LABEL } from '../../types/editorActivity';
import { useEditorActivityStore } from '../../stores/editorActivityStore';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { useActivityStore } from '../../stores/activityStore';
import { useUiStore } from '../../stores/uiStore';
import { validateActivityLive } from '../../game/editor/validateActivity';
import { ActivityArenaEditor } from './ActivityArenaEditor';
import { ActivityObjectiveEditor } from './ActivityObjectiveEditor';
import { ActivityRewardEditor } from './ActivityRewardEditor';
import { ActivityParticipantEditor } from './ActivityParticipantEditor';

const inp = 'w-full rounded bg-slate-800 px-2 py-1 text-xs text-slate-100';
const lbl = 'text-[10px] font-semibold uppercase tracking-wide text-slate-400';
const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="flex flex-col gap-0.5"><span className={lbl}>{label}</span>{children}</label>
);
const TONES = ['neutral', 'energetic', 'dramatic', 'playful', 'tense', 'solemn'];
const COMMENTARY = ['intro', 'rival', 'result', 'event'];
const csv = (a?: string[]) => (a ?? []).join(', ');
const parseCsv = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

type Tab = 'overview' | 'arena' | 'objectives' | 'rewards' | 'participants';

// Phase 102 — full inspector for one editor activity: overview + LLM director + validation +
// Test/Trigger + sub-tabs (arena / objectives / rewards / participants).
export const ActivityInspector = ({ ea }: { ea: EditorActivity }) => {
  const updateActivity = useEditorActivityStore((s) => s.updateActivity);
  const removeActivity = useEditorActivityStore((s) => s.removeActivity);
  const closeHub = useUiStore((s) => s.toggleEditorHub);
  const [tab, setTab] = useState<Tab>('overview');
  const [msg, setMsg] = useState<string | null>(null);

  const set = (patch: Partial<EditorActivity>) => updateActivity(ea.def.id, patch);
  const setDef = (patch: Partial<ActivityDefinition>) => set({ def: { ...ea.def, ...patch } });
  const valid = validateActivityLive(ea);
  const d = ea.def;

  const test = () => { closeHub(); useActivityStore.getState().startActivity(d.id); };
  const placeTrigger = () => {
    const id = useEditorTriggerStore.getState().addTrigger(d.zoneId, 'activityTrigger');
    useEditorTriggerStore.getState().updateTrigger(id, { activityId: d.id, interactionLabel: d.title, activity: { activityId: d.id } });
    setMsg('Placed activityTrigger (adjust position/conditions in ⚡ Triggers).');
  };
  const toggleCommentary = (c: string) => {
    const cur = ea.allowedCommentaryTypes ?? [];
    set({ allowedCommentaryTypes: cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c] });
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <h3 className="flex-1 truncate text-base font-bold text-teal-100">{d.title}</h3>
        <span className="rounded bg-teal-900/40 px-1.5 py-0.5 text-[10px] text-teal-200">{ACTIVITY_TYPE_LABEL[d.activityType]}</span>
        <button onClick={test} className="rounded border border-teal-700/50 bg-teal-700/20 px-2.5 py-1 text-xs font-semibold text-teal-100 hover:bg-teal-700/30">▶ Test</button>
        <button onClick={placeTrigger} title="Place an activityTrigger linked to this activity" className="rounded border border-amber-700/50 bg-amber-700/15 px-2 py-1 text-xs text-amber-100 hover:bg-amber-700/25">⚡ Trigger</button>
        <button onClick={() => removeActivity(d.id)} className="rounded border border-red-700/50 bg-red-700/15 px-2 py-1 text-xs text-red-200 hover:bg-red-700/25">🗑</button>
      </div>

      {(!valid.ok || valid.warnings.length > 0) && (
        <div className={`rounded border px-2 py-1 text-[11px] ${valid.ok ? 'border-amber-700/50 bg-amber-900/20 text-amber-200' : 'border-red-700/50 bg-red-900/30 text-red-200'}`}>
          {[...valid.errors.map((e) => `⛔ ${e}`), ...valid.warnings.map((w) => `⚠ ${w}`)].join(' · ')}
        </div>
      )}
      {msg && <p className="rounded bg-slate-900/60 px-2 py-1 text-[11px] text-slate-300">{msg}</p>}

      <div className="flex flex-wrap gap-1.5">
        {(['overview', 'arena', 'objectives', 'rewards', 'participants'] as Tab[]).map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`rounded px-2.5 py-1 text-xs font-semibold capitalize ${tab === t ? 'bg-violet-600/30 text-violet-100' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>{t}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <Field label="title"><input value={d.title} onChange={(e) => setDef({ title: e.target.value })} className={inp} /></Field>
            <Field label="code"><input value={ea.code ?? ''} onChange={(e) => set({ code: e.target.value })} className={inp} /></Field>
            <Field label="recommendedLevel"><input type="number" min={1} value={d.recommendedLevel} onChange={(e) => setDef({ recommendedLevel: parseInt(e.target.value, 10) || 1 })} className={inp} /></Field>
            <Field label="durationSeconds"><input type="number" min={1} value={d.durationSeconds} onChange={(e) => setDef({ durationSeconds: parseInt(e.target.value, 10) || 1 })} className={inp} /></Field>
            <Field label="description"><input value={d.description} onChange={(e) => setDef({ description: e.target.value })} className={`col-span-2 ${inp}`} /></Field>
            <Field label="tags (,)"><input value={csv(d.tags)} onChange={(e) => setDef({ tags: parseCsv(e.target.value) })} className={inp} /></Field>
          </div>

          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">LLM Director (text only — never changes score/rewards/outcome)</div>
          <div className="grid grid-cols-2 gap-2 rounded border border-violet-700/30 bg-violet-950/20 p-2">
            <label className="col-span-2 flex items-center gap-1.5 text-xs text-slate-300"><input type="checkbox" checked={d.llmDirectorEnabled} onChange={(e) => setDef({ llmDirectorEnabled: e.target.checked })} className="accent-violet-500" /> llmDirectorEnabled</label>
            <Field label="desiredTone">
              <select value={ea.desiredTone ?? 'neutral'} onChange={(e) => set({ desiredTone: e.target.value })} className={inp}>
                {TONES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <div>
              <div className={lbl}>allowedCommentaryTypes</div>
              <div className="flex flex-wrap gap-2 pt-1">
                {COMMENTARY.map((c) => <label key={c} className="flex items-center gap-1 text-[10px] text-slate-300"><input type="checkbox" checked={(ea.allowedCommentaryTypes ?? []).includes(c)} onChange={() => toggleCommentary(c)} className="accent-violet-500" />{c}</label>)}
              </div>
            </div>
            <Field label="fallbackIntroText"><input value={d.fallbackIntroText ?? ''} onChange={(e) => setDef({ fallbackIntroText: e.target.value })} className={`col-span-2 ${inp}`} /></Field>
            <Field label="fallbackResultText"><input value={d.fallbackResultText ?? ''} onChange={(e) => setDef({ fallbackResultText: e.target.value })} className={`col-span-2 ${inp}`} /></Field>
          </div>
        </div>
      )}
      {tab === 'arena' && <ActivityArenaEditor ea={ea} onChange={set} />}
      {tab === 'objectives' && <ActivityObjectiveEditor ea={ea} onChange={set} />}
      {tab === 'rewards' && <ActivityRewardEditor ea={ea} onChange={set} />}
      {tab === 'participants' && <ActivityParticipantEditor ea={ea} onChange={set} />}
    </div>
  );
};
