import { useActivityStore } from '../../stores/activityStore';
import { usePlayerStore } from '../../stores/playerStore';
import { ACTIVITY_DEFINITIONS } from '../../data/activities';
import { ActivityDirectorPanel } from './ActivityDirectorPanel';

// Phase 77 — dev-only debug entry point. Prepare/begin/complete/fail the sample
// activity and inspect the live instance + history without real gameplay.

interface ActivityDebugPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const SAMPLE_ID = 'activity_debug_courtyard_race';
const RUSH_ID = 'activity_enemy_rush_courtyard';
const COLLECT_ID = 'activity_collection_rush_courtyard';
const HIDESEEK_ID = 'activity_hide_and_seek_courtyard';
const DEFENSE_ID = 'activity_defense_zone_courtyard';

const BTN_TONES: Record<string, string> = {
  slate: 'bg-slate-700 hover:bg-slate-600',
  amber: 'bg-amber-500 hover:bg-amber-400 text-slate-900',
  rose: 'bg-rose-600 hover:bg-rose-500',
  emerald: 'bg-emerald-600 hover:bg-emerald-500',
};

function Btn({ label, onClick, disabled, tone = 'slate' }: { label: string; onClick: () => void; disabled?: boolean; tone?: 'slate' | 'amber' | 'rose' | 'emerald' }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`rounded-lg px-3 py-2 text-sm font-bold text-white transition disabled:opacity-30 ${BTN_TONES[tone]}`}>
      {label}
    </button>
  );
}

export function ActivityDebugPanel({ isOpen, onClose }: ActivityDebugPanelProps) {
  const active = useActivityStore((s) => s.activeActivity);
  const history = useActivityStore((s) => s.activityHistory);
  const completedIds = useActivityStore((s) => s.completedActivityIds);
  const startActivity = useActivityStore((s) => s.startActivity);
  const beginActivity = useActivityStore((s) => s.beginActivity);
  const completeActivity = useActivityStore((s) => s.completeActivity);
  const failActivity = useActivityStore((s) => s.failActivity);
  const resetActivityDebug = useActivityStore((s) => s.resetActivityDebug);
  const areaId = usePlayerStore((s) => s.currentAreaId);

  if (!isOpen) return null;

  const status = active?.status ?? 'inactive';
  const hereActivities = Object.values(ACTIVITY_DEFINITIONS).filter((d) => d.zoneId === areaId);

  return (
    <div className="pointer-events-auto absolute right-4 top-4 z-[70] w-80 rounded-2xl border border-white/10 bg-slate-900/95 p-4 text-white shadow-2xl">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-lg font-black text-orange-200">⚙ Activity Debug</h3>
        <button type="button" onClick={onClose} className="rounded bg-slate-700 px-2 py-0.5 text-sm hover:bg-slate-600">✕</button>
      </div>

      <div className="mb-3 rounded-lg bg-black/40 px-3 py-2 text-xs">
        <div>Status: <span className="font-bold text-amber-200">{status}</span></div>
        {active && <div>Instance: {active.instanceId}</div>}
        <div>Completed ids: {completedIds.length} · History: {history.length}</div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Btn label="Prepare Race" tone="amber" disabled={!!active} onClick={() => startActivity(SAMPLE_ID)} />
        <Btn label="Prepare Rush" tone="amber" disabled={!!active} onClick={() => startActivity(RUSH_ID)} />
        <Btn label="Prepare Collection" tone="amber" disabled={!!active} onClick={() => startActivity(COLLECT_ID)} />
        <Btn label="Prepare Hide&Seek" tone="amber" disabled={!!active} onClick={() => startActivity(HIDESEEK_ID)} />
        <Btn label="Prepare Defense" tone="amber" disabled={!!active} onClick={() => startActivity(DEFENSE_ID)} />
        <Btn label="Begin" disabled={status !== 'preparing'} onClick={beginActivity} />
        <Btn label="Complete (win)" tone="emerald" disabled={status !== 'running'} onClick={() => completeActivity('win')} />
        <Btn label="Fail" tone="rose" disabled={status !== 'running'} onClick={failActivity} />
        <Btn label="Reset" onClick={resetActivityDebug} />
      </div>

      <div className="mt-3 text-[0.7rem] text-slate-400">
        {Object.keys(ACTIVITY_DEFINITIONS).length} activity def(s) · {hereActivities.length} in this area
      </div>

      {/* Phase 84 — activities available in the current zone */}
      <div className="mt-2 max-h-40 overflow-y-auto rounded-lg bg-black/40 p-1.5">
        <div className="mb-1 px-1 text-[0.65rem] font-bold text-slate-400">This area ({areaId})</div>
        {hereActivities.length === 0 ? (
          <div className="px-1 text-[0.65rem] text-slate-500">No activities here. Visit the courtyard or other zones.</div>
        ) : (
          hereActivities.map((d) => (
            <button
              key={d.id}
              type="button"
              disabled={!!active}
              onClick={() => startActivity(d.id)}
              className="flex w-full items-center justify-between rounded px-2 py-1 text-left text-xs hover:bg-slate-700/60 disabled:opacity-30"
            >
              <span className="truncate text-slate-200">{d.title}</span>
              <span className="ml-2 shrink-0 rounded bg-slate-700 px-1.5 py-0.5 text-[0.55rem] text-slate-300">{d.activityType}</span>
            </button>
          ))
        )}
      </div>

      {/* Phase 83 — LLM activity director (advisory only) */}
      <ActivityDirectorPanel />
    </div>
  );
}
