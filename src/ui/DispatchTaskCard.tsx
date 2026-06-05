import { Clock, MapPin } from 'lucide-react';
import type { DispatchTask } from '../types/dispatch';
import { TYPE_BADGE } from './dispatchTypeBadge';

interface DispatchTaskCardProps {
  task: DispatchTask;
  selected: boolean;
  locked: boolean;        // onceOnly + already completed
  onSelect: () => void;
}

// Phase 37 — a selectable card in the available-task list.
export const DispatchTaskCard = ({ task, selected, locked, onSelect }: DispatchTaskCardProps) => {
  const badge = TYPE_BADGE[task.taskType];
  return (
    <button
      onClick={onSelect}
      disabled={locked}
      className={`w-full rounded-xl border px-3 py-2.5 text-left transition ${
        selected
          ? 'border-amber-400/70 bg-amber-500/10 ring-1 ring-amber-400/40'
          : 'border-slate-800 bg-slate-900/60 hover:bg-slate-900'
      } ${locked ? 'opacity-50' : ''}`}
    >
      <div className="flex items-center gap-2">
        <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${badge.cls}`}>{badge.label}</span>
        <span className="truncate text-sm font-bold text-slate-100">{task.title}</span>
        {locked && <span className="ml-auto shrink-0 text-[10px] text-slate-500">Done</span>}
      </div>
      <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">{task.description}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500">
        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{task.targetZoneId.replace('area_', '')}</span>
        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{task.durationSeconds}s</span>
        <span>Lv {task.requiredLevel}+</span>
        <span>{'★'.repeat(task.difficulty)}</span>
      </div>
    </button>
  );
};
