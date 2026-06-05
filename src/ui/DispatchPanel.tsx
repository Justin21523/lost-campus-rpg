import { useEffect, useMemo, useState } from 'react';
import { Send, Sparkles, Truck, X, Zap } from 'lucide-react';
import { useDispatchStore } from '../stores/dispatchStore';

import { useYokaiRosterStore } from '../stores/yokaiRosterStore';
import { DISPATCH_TASKS, getDispatchTask } from '../data/dispatchTasks';
import { getYokaiDefinition } from '../data/yokaiDefinitions';
import { getYokaiModelProfile } from '../data/yokaiModelProfiles';
import { computeDispatchSuccess } from '../game/yokai/dispatchSuccess';
import { DispatchTaskCard } from './DispatchTaskCard';
import { DispatchSlotCard } from './DispatchSlotCard';
import { TYPE_BADGE } from './dispatchTypeBadge';

interface DispatchPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const isDev = import.meta.env.DEV;
const slotsOf = (taskId: string) => Math.max(1, getDispatchTask(taskId)?.slots ?? 1);
const fmt = (ms: number) => `${Math.ceil(ms / 1000)}s`;

export const DispatchPanel = ({ isOpen, onClose }: DispatchPanelProps) => {
  const instances = useYokaiRosterStore((s) => s.instances);
  const missions = useDispatchStore((s) => s.missions);
  const completedOnce = useDispatchStore((s) => s.completedOnceTaskIds);
  const startDispatch = useDispatchStore((s) => s.startDispatch);
  const claim = useDispatchStore((s) => s.claim);
  const debugComplete = useDispatchStore((s) => s.debugComplete);
  const canStart = useDispatchStore((s) => s.canStart);
  const isOnMission = useDispatchStore((s) => s.isOnMission);
  const llmReport = useDispatchStore((s) => s.lastLLMReport);

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [assigned, setAssigned] = useState<string[]>([]);
  // `now` is kept in state (updated each second) so render stays pure — no Date.now() in render.
  const [now, setNow] = useState(() => Date.now());

  // Advance the clock once a second while open to drive countdowns.
  useEffect(() => {
    if (!isOpen) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [isOpen]);

  const instOf = useMemo(() => {
    const map = new Map(instances.map((i) => [i.instanceId, i]));
    return (id: string | null) => (id ? map.get(id) : undefined);
  }, [instances]);

  if (!isOpen) return null;

  const nameOf = (id: string | null) => {
    const inst = instOf(id);
    if (!inst) return '—';
    return inst.nickname ?? getYokaiDefinition(inst.yokaiId)?.commonEnglishName ?? inst.yokaiId;
  };
  const colorOf = (id: string | null) => {
    const inst = instOf(id);
    const def = inst ? getYokaiDefinition(inst.yokaiId) : undefined;
    return (def ? getYokaiModelProfile(def.modelProfileId)?.placeholderColor : undefined) ?? '#888';
  };
  const metaOf = (id: string | null) => {
    const inst = instOf(id);
    if (!inst) return undefined;
    const def = getYokaiDefinition(inst.yokaiId);
    return `Lv ${inst.level}${def ? ` · ${def.roles[0] ?? ''}` : ''}`;
  };

  const selectTask = (taskId: string) => {
    setSelectedTaskId(taskId);
    setAssigned([]);
  };

  const task = selectedTaskId ? getDispatchTask(selectedTaskId) : undefined;
  const slotCount = selectedTaskId ? slotsOf(selectedTaskId) : 0;
  const slots: (string | null)[] = Array.from({ length: slotCount }, (_, i) => assigned[i] ?? null);

  const addToFirstFree = (id: string) => {
    if (assigned.includes(id) || assigned.length >= slotCount) return;
    setAssigned((a) => [...a, id]);
  };
  const removeFromSlot = (id: string) => setAssigned((a) => a.filter((x) => x !== id));

  const assignedInstances = assigned.map((id) => instOf(id)).filter((i): i is NonNullable<typeof i> => !!i);
  const estimate = task && assignedInstances.length > 0 ? computeDispatchSuccess(task, assignedInstances) : null;
  const startCheck = task ? canStart(task, assigned) : { ok: false };

  // Recruited yokai that are not currently on a mission.
  const available = instances.filter((i) => !isOnMission(i.instanceId));

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
      <div className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-amber-700/50 bg-slate-950/95 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-amber-900/30 via-slate-900 to-slate-900 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 ring-1 ring-amber-400/40">
              <Truck className="h-6 w-6 text-amber-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-50">Yokai Dispatch</h2>
              <p className="text-xs text-slate-400">{missions.length} active · send befriended yokai on missions</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close dispatch" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X size={22} />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[1fr_340px]">
          {/* Left: active missions + available tasks */}
          <div className="min-h-0 space-y-5 overflow-y-auto p-5">
            {/* Active missions */}
            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-300">Active Missions</h3>
              {missions.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-800 bg-slate-900/40 px-3 py-3 text-xs text-slate-500">
                  No active missions. Pick a task on the right to dispatch a yokai.
                </p>
              ) : (
                <div className="space-y-2">
                  {missions.map((m) => {
                    const mt = getDispatchTask(m.taskId);
                    const ready = now >= m.endsAt;
                    const total = mt ? mt.durationSeconds * 1000 : 1;
                    const pct = Math.min(100, Math.round(((total - Math.max(0, m.endsAt - now)) / total) * 100));
                    return (
                      <div key={m.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-sm font-semibold text-slate-100">{mt?.title ?? m.taskId}</span>
                          <span className="ml-auto shrink-0 text-[11px] text-slate-400">
                            {ready ? 'Ready' : fmt(m.endsAt - now)}
                          </span>
                        </div>
                        <div className="mt-1 truncate text-[11px] text-slate-500">
                          {m.instanceIds.map((id) => nameOf(id)).join(', ')}
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                          <div className={`h-full rounded-full ${ready ? 'bg-emerald-400' : 'bg-amber-400'}`} style={{ width: `${pct}%` }} />
                        </div>
                        <div className="mt-2 flex gap-1.5">
                          {ready ? (
                            <button onClick={() => claim(m.id)} className="flex items-center gap-1.5 rounded-md border border-emerald-600/50 bg-emerald-600/15 px-2.5 py-1 text-xs font-semibold text-emerald-200 hover:bg-emerald-600/25">
                              <Sparkles className="h-3.5 w-3.5" /> Claim rewards
                            </button>
                          ) : (
                            isDev && (
                              <button onClick={() => debugComplete(m.id)} className="flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/60 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800">
                                <Zap className="h-3.5 w-3.5" /> Debug complete
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Available tasks */}
            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-300">Available Tasks</h3>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {DISPATCH_TASKS.map((t) => (
                  <DispatchTaskCard
                    key={t.id}
                    task={t}
                    selected={selectedTaskId === t.id}
                    locked={!!t.onceOnly && completedOnce.includes(t.id)}
                    onSelect={() => selectTask(t.id)}
                  />
                ))}
              </div>
            </section>
          </div>

          {/* Right: composer */}
          <div className="min-h-0 overflow-y-auto border-l border-slate-800 bg-slate-900/40 p-4">
            {!task ? (
              <p className="py-8 text-center text-sm text-slate-600">Select a task to assign yokai.</p>
            ) : (
              <div className="space-y-4">
                <div>
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${TYPE_BADGE[task.taskType].cls}`}>
                    {TYPE_BADGE[task.taskType].label}
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-slate-50">{task.title}</h3>
                  <p className="mt-0.5 text-xs text-slate-400">{task.description}</p>
                  <div className="mt-1 text-[11px] text-slate-500">
                    Duration {task.durationSeconds}s · Lv {task.requiredLevel}+ · Difficulty {'★'.repeat(task.difficulty)}
                  </div>
                  {task.recommendedRoles.length > 0 && (
                    <div className="mt-1 text-[11px] text-slate-400">Recommended: {task.recommendedRoles.join(', ')}</div>
                  )}
                </div>

                {/* Slots */}
                <div>
                  <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Assigned ({assigned.length}/{slotCount})</div>
                  <div className="flex flex-wrap gap-2">
                    {slots.map((id, i) => (
                      <DispatchSlotCard
                        key={i}
                        index={i}
                        instanceId={id}
                        name={nameOf(id)}
                        color={colorOf(id)}
                        meta={metaOf(id)}
                        droppable={false}
                        onAssign={() => {}}
                        onRemove={() => id && removeFromSlot(id)}
                      />
                    ))}
                  </div>
                </div>

                {/* Success estimate */}
                <div className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Estimated success</span>
                    <span className="font-bold text-amber-300">{estimate ? `${Math.round(estimate.chance * 100)}%` : '—'}</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400" style={{ width: `${estimate ? Math.round(estimate.chance * 100) : 0}%` }} />
                  </div>
                </div>

                {/* Start */}
                <button
                  onClick={() => { if (selectedTaskId && startDispatch(selectedTaskId, assigned)) setAssigned([]); }}
                  disabled={!startCheck.ok}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-amber-600/50 bg-amber-600/20 px-3 py-2 text-sm font-semibold text-amber-100 hover:bg-amber-600/30 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send className="h-4 w-4" /> Start Dispatch
                </button>
                {!startCheck.ok && startCheck.reason && (
                  <p className="-mt-2 text-center text-[11px] text-amber-400/80">{startCheck.reason}</p>
                )}

                {/* Recruited picker */}
                <div>
                  <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">Available Yokai</div>
                  {available.length === 0 ? (
                    <p className="text-xs text-slate-600">No idle yokai. Befriend more or wait for missions to finish.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {available.map((inst) => {
                        const picked = assigned.includes(inst.instanceId);
                        const full = assigned.length >= slotCount && !picked;
                        const tooLow = inst.level < task.requiredLevel;
                        return (
                          <button
                            key={inst.instanceId}
                            onClick={() => (picked ? removeFromSlot(inst.instanceId) : addToFirstFree(inst.instanceId))}
                            disabled={(full || tooLow) && !picked}
                            className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left ${
                              picked ? 'border-amber-400/70 bg-amber-500/15' : 'border-slate-800 bg-slate-900/60 hover:bg-slate-900'
                            } ${(full || tooLow) && !picked ? 'opacity-40' : ''}`}
                          >
                            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: colorOf(inst.instanceId) }} />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-sm font-semibold text-slate-100">{nameOf(inst.instanceId)}</div>
                              <div className="truncate text-[10px] text-slate-500">{metaOf(inst.instanceId)}</div>
                            </div>
                            {tooLow && <span className="shrink-0 text-[9px] uppercase text-amber-400/80">Lv low</span>}
                            {picked && <span className="shrink-0 text-[9px] uppercase text-amber-300">Picked</span>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* LLM Mission Report */}
        {llmReport && (
          <section className="border-t border-slate-800 px-5 py-3">
            <div className="mb-1.5 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-violet-400" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300">
                Last Mission Report
              </span>
              <span className="rounded border border-yellow-700/40 bg-yellow-950/20 px-1 py-px text-[8px] font-bold text-yellow-400">
                needsReview
              </span>
            </div>
            <p className="text-xs font-medium text-violet-100">{llmReport.data.shortSummary}</p>
            {llmReport.data.fullReport && (
              <p className="mt-1 text-xs leading-relaxed text-slate-300">{llmReport.data.fullReport}</p>
            )}
            {llmReport.data.clueText && (
              <p className="mt-1 text-xs italic text-amber-400">→ {llmReport.data.clueText}</p>
            )}
            {(llmReport.data.yokaiCommentLines?.length ?? 0) > 0 && (
              <div className="mt-1.5 space-y-0.5">
                {llmReport.data.yokaiCommentLines!.map((line, i) => (
                  <p key={i} className="text-[11px] italic text-slate-400">&ldquo;{line}&rdquo;</p>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
