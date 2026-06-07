import { useMemo, useState } from 'react';
import type { ActivityType, ActivityDefinition } from '../../types/activity';
import type { EditorActivity } from '../../types/editorActivity';
import { useEditorActivityStore } from '../../stores/editorActivityStore';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { useActivityStore } from '../../stores/activityStore';
import { usePlayerStore } from '../../stores/playerStore';
import { useUiStore } from '../../stores/uiStore';
import { ActivityArenaEditor } from './ActivityArenaEditor';
import { ActivityObjectiveEditor } from './ActivityObjectiveEditor';

const ACTIVITY_TYPES: ActivityType[] = ['race', 'itemRace', 'enemyRush', 'defenseZone', 'collectionRush', 'hideAndSeek', 'puzzleSprint', 'bossPreparation'];
const inp = 'w-full rounded bg-slate-800 px-2 py-1 text-xs text-slate-100';
const lbl = 'text-[10px] font-semibold uppercase tracking-wide text-slate-400';
const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="flex flex-col gap-0.5"><span className={lbl}>{label}</span>{children}</label>
);

const Overview = ({ ea, set }: { ea: EditorActivity; set: (p: Partial<EditorActivity>) => void }) => {
  const d = ea.def;
  const setDef = (patch: Partial<ActivityDefinition>) => set({ def: { ...d, ...patch } });
  return (
    <div className="grid grid-cols-2 gap-2">
      <Field label="title"><input value={d.title} onChange={(e) => setDef({ title: e.target.value })} className={inp} /></Field>
      <Field label="activityType"><input value={d.activityType} disabled className={`${inp} opacity-60`} /></Field>
      <Field label="description"><input value={d.description} onChange={(e) => setDef({ description: e.target.value })} className={inp} /></Field>
      <Field label="recommendedLevel"><input type="number" min={1} value={d.recommendedLevel} onChange={(e) => setDef({ recommendedLevel: parseInt(e.target.value, 10) || 1 })} className={inp} /></Field>
      <Field label="durationSeconds"><input type="number" min={1} value={d.durationSeconds} onChange={(e) => setDef({ durationSeconds: parseInt(e.target.value, 10) || 1 })} className={inp} /></Field>
      <Field label="minParticipants"><input type="number" min={1} value={d.minParticipants} onChange={(e) => setDef({ minParticipants: parseInt(e.target.value, 10) || 1 })} className={inp} /></Field>
      <Field label="maxParticipants"><input type="number" min={1} value={d.maxParticipants} onChange={(e) => setDef({ maxParticipants: parseInt(e.target.value, 10) || 1 })} className={inp} /></Field>
      <Field label="tags (,)"><input value={d.tags.join(', ')} onChange={(e) => setDef({ tags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) })} className={inp} /></Field>
      <label className="col-span-2 flex items-center gap-1.5 text-xs text-slate-400"><input type="checkbox" checked={d.llmDirectorEnabled} onChange={(e) => setDef({ llmDirectorEnabled: e.target.checked })} className="accent-violet-500" /> llmDirectorEnabled</label>
    </div>
  );
};

export const ActivityEditorPanel = () => {
  const activities = useEditorActivityStore((s) => s.activities);
  const selectedId = useEditorActivityStore((s) => s.selectedActivityId);
  const selectActivity = useEditorActivityStore((s) => s.selectActivity);
  const addActivity = useEditorActivityStore((s) => s.addActivity);
  const updateActivity = useEditorActivityStore((s) => s.updateActivity);
  const removeActivity = useEditorActivityStore((s) => s.removeActivity);
  const areaId = usePlayerStore((s) => s.currentAreaId);
  const closeHub = useUiStore((s) => s.toggleEditorHub);

  const [type, setType] = useState<ActivityType>('race');
  const [tab, setTab] = useState<'overview' | 'arena' | 'objectives'>('overview');
  const [msg, setMsg] = useState<string | null>(null);

  const areaActivities = useMemo(() => activities.filter((a) => a.def.zoneId === areaId), [activities, areaId]);
  const ea = activities.find((a) => a.def.id === selectedId) ?? null;
  const set = (p: Partial<EditorActivity>) => { if (ea) updateActivity(ea.def.id, p); };

  const testActivity = () => {
    if (!ea) return;
    closeHub();
    useActivityStore.getState().startActivity(ea.def.id);
    useActivityStore.getState().beginActivity();
  };
  const placeTrigger = () => {
    if (!ea) return;
    const id = useEditorTriggerStore.getState().addTrigger(ea.def.zoneId, 'activityTrigger');
    useEditorTriggerStore.getState().updateTrigger(id, { activityId: ea.def.id, interactionLabel: ea.def.title });
    setMsg('Placed activityTrigger (adjust position/conditions in ⚡ Triggers).');
  };

  return (
    <div className="flex h-full gap-3 text-sm">
      <div className="flex w-48 shrink-0 flex-col">
        <div className="mb-1.5 flex gap-1">
          <select value={type} onChange={(e) => setType(e.target.value as ActivityType)} className="flex-1 rounded bg-slate-800 px-1.5 py-1 text-[11px] text-slate-100">
            {ACTIVITY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <button onClick={() => { const id = addActivity(areaId, type); selectActivity(id); setTab('overview'); }} className="rounded border border-emerald-700/50 bg-emerald-700/20 px-2 py-1 text-[11px] font-semibold text-emerald-100 hover:bg-emerald-700/30">+ New</button>
        </div>
        <p className="mb-1 text-[10px] text-slate-500">Area activities · {areaActivities.length}</p>
        <div className="flex-1 overflow-y-auto pr-1">
          {areaActivities.map((a) => (
            <button key={a.def.id} onClick={() => selectActivity(a.def.id)} className={`mb-0.5 flex w-full items-center gap-1 rounded px-2 py-1 text-left text-xs ${selectedId === a.def.id ? 'bg-teal-600/30 text-teal-100' : 'text-slate-300 hover:bg-slate-800'}`}>
              <span className="flex-1 truncate">{a.def.title}</span>
              <span className="text-[9px] text-slate-500">{a.def.activityType}</span>
            </button>
          ))}
          {areaActivities.length === 0 && <p className="px-2 py-3 text-xs text-slate-500">No activities yet.</p>}
        </div>
      </div>

      {!ea ? (
        <div className="flex flex-1 items-center justify-center text-sm text-slate-500">Select an activity, or + New to create one.</div>
      ) : (
        <div className="flex-1 overflow-y-auto pr-1">
          <div className="mb-2 flex items-center gap-2">
            <h3 className="flex-1 truncate text-base font-bold text-teal-100">{ea.def.title}</h3>
            <button onClick={testActivity} className="rounded border border-teal-700/50 bg-teal-700/20 px-2.5 py-1 text-xs font-semibold text-teal-100 hover:bg-teal-700/30">▶ Test</button>
            <button onClick={placeTrigger} className="rounded border border-amber-700/50 bg-amber-700/15 px-2 py-1 text-xs text-amber-100 hover:bg-amber-700/25" title="Place an activityTrigger linked to this activity">⚡ Trigger</button>
            <button onClick={() => { removeActivity(ea.def.id); }} className="rounded border border-slate-600 bg-slate-800/70 px-2 py-1 text-xs text-slate-200 hover:bg-slate-700">🗑</button>
          </div>
          {msg && <p className="mb-2 rounded bg-slate-900/60 px-2 py-1 text-[11px] text-slate-300">{msg}</p>}
          <div className="mb-2 flex gap-1.5">
            {(['overview', 'arena', 'objectives'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`rounded px-2.5 py-1 text-xs font-semibold ${tab === t ? 'bg-violet-600/30 text-violet-100' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
                {t === 'overview' ? 'Overview' : t === 'arena' ? 'Arena' : 'Objectives'}
              </button>
            ))}
          </div>
          {tab === 'overview' && <Overview ea={ea} set={set} />}
          {tab === 'arena' && <ActivityArenaEditor ea={ea} onChange={set} />}
          {tab === 'objectives' && <ActivityObjectiveEditor ea={ea} onChange={set} />}
        </div>
      )}
    </div>
  );
};
