import { useActivityStore } from '../../stores/activityStore';
import { getActivityDefinition } from '../../data/activities';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { useActivityDirectorStore } from '../../stores/activityDirectorStore';

// Phase 77/78 — pre-activity briefing shown while the instance is in 'preparing'.
// For race activities the player can pick which owned yokai to deploy; re-preparing
// rebuilds the field with that racer. Begins or cancels.

export function ActivityStartPanel() {
  const active = useActivityStore((s) => s.activeActivity);
  const beginActivity = useActivityStore((s) => s.beginActivity);
  const cancelActivity = useActivityStore((s) => s.cancelActivity);
  const clearActiveActivity = useActivityStore((s) => s.clearActiveActivity);
  const startActivity = useActivityStore((s) => s.startActivity);
  const roster = useYokaiRosterStore((s) => s.instances);
  const introNarration = useActivityDirectorStore((s) => s.introNarration);

  if (!active || active.status !== 'preparing') return null;
  const def = getActivityDefinition(active.definitionId);
  const isRace = !!def?.raceConfigId;
  const playerEntry = active.participants.find((p) => p.isControlledByPlayer);
  const selectedInstanceId = playerEntry?.yokaiInstanceId;

  // Re-prepare the activity with a different racer (clear → start fresh in 'preparing').
  const pickRacer = (playerYokaiInstanceId?: string) => {
    const defId = active.definitionId;
    clearActiveActivity();
    startActivity(defId, playerYokaiInstanceId ? { playerYokaiInstanceId } : undefined);
  };

  return (
    <div className="pointer-events-auto absolute inset-0 z-[60] flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md rounded-2xl border-2 border-amber-300/40 bg-slate-900 p-6 text-white shadow-2xl">
        <h3 className="text-2xl font-black text-amber-200">{def?.title ?? 'Activity'}</h3>
        <p className="mt-1 text-sm text-slate-300">{def?.description}</p>
        {introNarration && <p className="mt-2 rounded-lg bg-indigo-500/15 px-3 py-2 text-sm italic text-indigo-100">🎬 “{introNarration}”</p>}

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded bg-slate-700 px-2 py-0.5">Type: {def?.activityType}</span>
          <span className="rounded bg-slate-700 px-2 py-0.5">Rec. Lv {def?.recommendedLevel}</span>
          <span className="rounded bg-slate-700 px-2 py-0.5">{def?.durationSeconds}s</span>
        </div>

        {isRace && (
          <div className="mt-4">
            <div className="mb-1 text-xs font-bold text-slate-400">Your racer</div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => pickRacer(undefined)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${!selectedInstanceId ? 'bg-cyan-500 text-slate-900' : 'bg-slate-700 text-slate-200 hover:bg-slate-600'}`}
              >
                Run as yourself
              </button>
              {roster.slice(0, 8).map((inst) => {
                const yd = getYokaiDefinition(inst.yokaiId);
                const sel = inst.instanceId === selectedInstanceId;
                return (
                  <button
                    key={inst.instanceId}
                    type="button"
                    onClick={() => pickRacer(inst.instanceId)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${sel ? 'bg-cyan-500 text-slate-900' : 'bg-slate-700 text-slate-200 hover:bg-slate-600'}`}
                  >
                    {(inst.nickname ?? yd?.commonEnglishName ?? inst.yokaiId)} · Lv{inst.level}
                  </button>
                );
              })}
              {roster.length === 0 && <span className="text-xs text-slate-500">No yokai owned — running as yourself.</span>}
            </div>
          </div>
        )}

        <div className="mt-4">
          <div className="mb-1 text-xs font-bold text-slate-400">Participants</div>
          <ul className="space-y-1">
            {active.participants.map((p) => (
              <li key={p.participantId} className="flex items-center gap-2 text-sm">
                <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: p.color }} />
                <span className={p.isControlledByPlayer ? 'font-bold text-cyan-200' : 'text-slate-200'}>{p.displayName}</span>
                <span className="text-xs text-slate-500">({p.participantType})</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 flex gap-2">
          <button
            type="button"
            onClick={beginActivity}
            className="flex-1 rounded-xl bg-gradient-to-b from-amber-400 to-amber-600 px-4 py-3 text-base font-bold text-slate-900 shadow-lg hover:from-amber-300"
          >
            Begin
          </button>
          <button
            type="button"
            onClick={() => { cancelActivity(); clearActiveActivity(); }}
            className="rounded-xl bg-slate-700 px-4 py-3 text-base font-bold text-white hover:bg-slate-600"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
