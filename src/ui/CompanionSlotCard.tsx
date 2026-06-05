import { Footprints, X } from 'lucide-react';

interface CompanionSlotCardProps {
  instanceId: string | null;
  name: string;
  color: string;
  meta?: string;
  droppable: boolean;
  onAssign: () => void;
  onRemove: () => void;
}

// Phase 35 — the single companion slot (this yokai follows the player on the map).
export const CompanionSlotCard = ({
  instanceId, name, color, meta, droppable, onAssign, onRemove,
}: CompanionSlotCardProps) => {
  if (!instanceId) {
    return (
      <button
        onClick={droppable ? onAssign : undefined}
        disabled={!droppable}
        className={`flex min-h-[60px] w-full items-center gap-2 rounded-lg border border-dashed px-3 py-2 text-left ${
          droppable ? 'border-sky-500/60 bg-sky-500/10 cursor-pointer' : 'border-slate-700 bg-slate-900/50'
        }`}
      >
        <Footprints className="h-4 w-4 text-slate-500" />
        <span className="text-xs text-slate-500">{droppable ? 'Click to set companion' : 'No companion'}</span>
      </button>
    );
  }
  return (
    <div className="flex min-h-[60px] w-full items-center gap-2 rounded-lg border border-sky-500/60 bg-sky-500/10 px-3 py-2">
      <Footprints className="h-4 w-4 text-sky-300" />
      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-slate-100">{name}</div>
        {meta && <div className="truncate text-[10px] text-slate-400">{meta}</div>}
      </div>
      <button onClick={onRemove} aria-label="Remove companion" className="text-slate-500 hover:text-red-300">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
