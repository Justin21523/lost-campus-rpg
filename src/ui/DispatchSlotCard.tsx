import { X } from 'lucide-react';

interface DispatchSlotCardProps {
  index: number;
  instanceId: string | null;
  name: string;
  color: string;
  meta?: string;
  droppable: boolean;     // a yokai is picked and can be placed here
  onAssign: () => void;
  onRemove: () => void;
}

// Phase 37 — one assignment slot inside the dispatch composer.
export const DispatchSlotCard = ({
  index, instanceId, name, color, meta, droppable, onAssign, onRemove,
}: DispatchSlotCardProps) => {
  if (!instanceId) {
    return (
      <button
        onClick={droppable ? onAssign : undefined}
        disabled={!droppable}
        className={`min-h-[56px] flex-1 rounded-lg border border-dashed px-3 py-2 text-left ${
          droppable ? 'border-amber-500/60 bg-amber-500/10 cursor-pointer' : 'border-slate-700 bg-slate-900/50'
        }`}
      >
        <div className="text-[10px] uppercase tracking-wide text-slate-500">Slot {index + 1}</div>
        <div className="text-xs text-slate-500">{droppable ? 'Click to assign' : 'Empty'}</div>
      </button>
    );
  }
  return (
    <div className="min-h-[56px] flex-1 rounded-lg border border-amber-500/60 bg-amber-500/10 px-3 py-2">
      <div className="flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-wide text-slate-500">Slot {index + 1}</div>
        <button onClick={onRemove} aria-label="Remove from slot" className="text-slate-500 hover:text-red-300">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
        <span className="truncate text-sm font-semibold text-slate-100">{name}</span>
      </div>
      {meta && <div className="truncate text-[10px] text-slate-400">{meta}</div>}
    </div>
  );
};
