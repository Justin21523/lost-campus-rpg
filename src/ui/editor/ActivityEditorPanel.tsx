import { useMemo } from 'react';
import { useEditorActivityStore } from '../../stores/editorActivityStore';
import { usePlayerStore } from '../../stores/playerStore';
import { ACTIVITY_TYPE_LABEL } from '../../types/editorActivity';
import { ActivityPalettePanel } from './ActivityPalettePanel';
import { ActivityInspector } from './ActivityInspector';

// Phase 93 / Phase 102 — activity editor (🎮 Mini-games). Left: type palette + area list.
// Right: full ActivityInspector (overview + LLM + arena/objectives/rewards/participants).
export const ActivityEditorPanel = () => {
  const activities = useEditorActivityStore((s) => s.activities);
  const selectedId = useEditorActivityStore((s) => s.selectedActivityId);
  const selectActivity = useEditorActivityStore((s) => s.selectActivity);
  const removeActivity = useEditorActivityStore((s) => s.removeActivity);
  const areaId = usePlayerStore((s) => s.currentAreaId);

  const areaActivities = useMemo(() => activities.filter((a) => a.def.zoneId === areaId), [activities, areaId]);
  const ea = activities.find((a) => a.def.id === selectedId) ?? null;

  return (
    <div className="flex h-full gap-3 text-sm">
      <div className="flex w-52 shrink-0 flex-col">
        <ActivityPalettePanel onCreated={(id) => selectActivity(id)} />
        <p className="mt-2 mb-1 text-[10px] text-slate-500">Area activities · {areaActivities.length}</p>
        <div className="flex-1 overflow-y-auto pr-1">
          {areaActivities.map((a) => (
            <div key={a.def.id} className={`mb-0.5 flex w-full items-center gap-1 rounded px-2 py-1 text-xs ${selectedId === a.def.id ? 'bg-teal-600/30 text-teal-100' : 'text-slate-300 hover:bg-slate-800'}`}>
              <button onClick={() => selectActivity(a.def.id)} className="flex min-w-0 flex-1 items-center gap-1 text-left">
                <span className="flex-1 truncate">{a.def.title}</span>
                <span className="text-[9px] text-slate-500">{ACTIVITY_TYPE_LABEL[a.def.activityType]}</span>
              </button>
              <button onClick={() => { if (window.confirm(`Delete activity "${a.def.title}"?`)) removeActivity(a.def.id); }} title="Delete activity" className="shrink-0 rounded px-1 text-red-300 hover:bg-red-700/30">🗑</button>
            </div>
          ))}
          {areaActivities.length === 0 && <p className="px-2 py-3 text-xs text-slate-500">No activities yet — create one above.</p>}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        {ea ? <ActivityInspector ea={ea} /> : <div className="flex h-full items-center justify-center text-sm text-slate-500">Select an activity, or create one.</div>}
      </div>
    </div>
  );
};
