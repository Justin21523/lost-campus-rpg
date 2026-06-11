import { usePlayerStore } from '../../stores/playerStore';
import { useEditorIncidentStore } from '../../stores/editorIncidentStore';
import { useWorldSelectStore } from '../../stores/worldSelectStore';
import { objKey } from '../../game/edit/sceneEditMerge';
import { INCIDENT_TYPES, RESCUE_STAGE_TYPES, type IncidentType, type RescueStageType } from '../../types/incident';
import { SOURCE_CONFIDENCES, type SourceConfidence } from '../../types/sourceConfidence';

// Incidents editor — authors placeable, multi-stage incidents. "+ Add Incident" creates one in the current
// area with a gizmo-movable spawn marker (IncidentMarkerEditLayer); 🎯 selects that marker in the 3D view.
// Self-contained (no shared editor utils / POLI rescue deps) so it ports cleanly into this fork.
const inputCls = 'w-full rounded bg-slate-800 px-2 py-1 text-xs text-slate-100 outline-none focus:bg-slate-700';
const lblCls = 'flex flex-col gap-0.5 text-[10px] text-slate-400';

export const IncidentEditorTab = () => {
  const areaId = usePlayerStore((s) => s.currentAreaId);
  const incidents = useEditorIncidentStore((s) => s.incidents);
  const selectedId = useEditorIncidentStore((s) => s.selectedId);
  const st = useEditorIncidentStore.getState();
  const here = incidents.filter((i) => i.spawnAreaId === areaId);
  const elsewhere = incidents.length - here.length;
  const sel = incidents.find((i) => i.id === selectedId && i.spawnAreaId === areaId) ?? null;

  return (
    <div className="space-y-3 text-xs text-slate-200">
      <div className="flex items-center gap-2">
        <span className="flex-1 font-semibold text-rose-200">🚨 Incidents · area <code className="text-slate-400">{areaId}</code></span>
        <button onClick={() => st.addIncident(areaId)} className="rounded bg-rose-600 px-2 py-1 text-[11px] font-bold text-white hover:bg-rose-500">+ Add Incident</button>
      </div>
      <p className="text-[10px] leading-relaxed text-slate-500">
        Each incident drops a 🚨 marker (drag in 3D to move its spawn point). {elsewhere > 0 && `${elsewhere} incident(s) in other areas.`}
      </p>

      {here.length === 0 && <p className="rounded border border-slate-700 bg-slate-900/60 px-2 py-3 text-center text-slate-500">No incidents in this area yet. Click “+ Add Incident”.</p>}

      {/* incident list */}
      <div className="flex flex-wrap gap-1">
        {here.map((i) => (
          <button key={i.id} onClick={() => st.selectIncident(i.id)} className={`rounded px-2 py-1 text-[11px] ${selectedId === i.id ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>{i.title}</button>
        ))}
      </div>

      {sel && (
        <div className="rounded-lg border border-slate-700 bg-slate-900/60 p-2">
          <div className="mb-2 flex items-center gap-2">
            <button onClick={() => useWorldSelectStore.getState().select(objKey(areaId, 'trigger', sel.id))} title="Select this incident's spawn marker in 3D" className="rounded px-1 text-sm text-rose-300 hover:bg-slate-800">🎯</button>
            <input value={sel.title} onChange={(e) => st.updateIncident(sel.id, { title: e.target.value })} className={`${inputCls} flex-1 font-semibold`} />
            <button onClick={() => st.duplicateIncident(sel.id)} className="rounded bg-slate-700 px-2 py-1 text-[10px] text-slate-100 hover:bg-slate-600">Dup</button>
            <button onClick={() => { if (confirm(`Delete “${sel.title}”?`)) st.removeIncident(sel.id); }} className="rounded bg-rose-700/70 px-2 py-1 text-[10px] text-white hover:bg-rose-600">Del</button>
          </div>

          <label className={lblCls}>Description
            <textarea value={sel.description} onChange={(e) => st.updateIncident(sel.id, { description: e.target.value })} rows={2} className={inputCls} />
          </label>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className={lblCls}>Type
              <select value={sel.type} onChange={(e) => st.updateIncident(sel.id, { type: e.target.value as IncidentType })} className={inputCls}>
                {INCIDENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <label className={lblCls}>Source confidence
              <select value={sel.sourceConfidence} onChange={(e) => st.updateIncident(sel.id, { sourceConfidence: e.target.value as SourceConfidence })} className={inputCls}>
                {SOURCE_CONFIDENCES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className={lblCls}>Difficulty (1–5)
              <input type="number" min={1} max={5} value={sel.difficulty ?? 1} onChange={(e) => st.updateIncident(sel.id, { difficulty: parseInt(e.target.value) || 1 })} className={inputCls} />
            </label>
            <label className={lblCls}>Reward EXP
              <input type="number" value={sel.reward.exp} onChange={(e) => st.updateIncident(sel.id, { reward: { ...sel.reward, exp: parseInt(e.target.value) || 0 } })} className={inputCls} />
            </label>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className={lblCls}>Safety lesson title
              <input value={sel.safetyLesson.title} onChange={(e) => st.updateIncident(sel.id, { safetyLesson: { ...sel.safetyLesson, title: e.target.value } })} className={inputCls} />
            </label>
            <label className={lblCls}>Safety lesson
              <input value={sel.safetyLesson.lesson} onChange={(e) => st.updateIncident(sel.id, { safetyLesson: { ...sel.safetyLesson, lesson: e.target.value } })} className={inputCls} />
            </label>
          </div>

          {/* stages */}
          <div className="mt-2 border-t border-slate-700/60 pt-2">
            <div className="mb-1 flex items-center gap-2">
              <span className="flex-1 text-[10px] font-semibold text-slate-400">Stages ({sel.stages.length})</span>
              <button onClick={() => st.addStage()} className="rounded bg-slate-700 px-2 py-0.5 text-[10px] text-slate-100 hover:bg-slate-600">+ Add Stage</button>
            </div>
            <div className="space-y-2">
              {sel.stages.map((s, i) => (
                <div key={s.id} className="rounded bg-slate-800/70 p-2">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="w-4 text-center text-[10px] text-slate-500">{i + 1}</span>
                    <input value={s.title} onChange={(e) => st.updateStage(i, { title: e.target.value })} className={`${inputCls} flex-1`} />
                    <select value={s.type} onChange={(e) => st.updateStage(i, { type: e.target.value as RescueStageType })} className="rounded bg-slate-800 px-1 py-1 text-[10px] text-slate-100">
                      {RESCUE_STAGE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <button onClick={() => st.removeStage(i)} className="rounded px-1 text-[10px] text-rose-300 hover:bg-slate-700">✕</button>
                  </div>
                  <input value={s.description} onChange={(e) => st.updateStage(i, { description: e.target.value })} placeholder="instruction" className={`${inputCls} mb-1`} />
                  {s.type === 'action' && (
                    <div className="grid grid-cols-2 gap-2">
                      <label className={lblCls}>Action count
                        <input type="number" value={s.actionCount ?? 8} onChange={(e) => st.updateStage(i, { actionCount: parseInt(e.target.value) || 0 })} className={inputCls} />
                      </label>
                      <label className={lblCls}>Time limit (s)
                        <input type="number" value={s.timeLimitSeconds ?? 20} onChange={(e) => st.updateStage(i, { timeLimitSeconds: parseInt(e.target.value) || 0 })} className={inputCls} />
                      </label>
                    </div>
                  )}
                  {s.type === 'waypoints' && <p className="text-[10px] text-slate-500">{s.waypointPositions?.length ?? 0} waypoint(s) — waypoint placement gizmos land with the rescue runtime.</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
