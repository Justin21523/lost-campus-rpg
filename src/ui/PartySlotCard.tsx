import { X } from 'lucide-react';

interface PartySlotCardProps {
  label: string;          // e.g. "Slot 1"
  instanceId: string | null;
  name: string;
  color: string;
  meta?: string;
  droppable: boolean;     // a yokai is picked and this empty slot can receive it
  accent: string;         // tailwind border/bg accent classes for a filled/droppable slot
  onAssign: () => void;
  onRemove: () => void;
}

// Phase 35 — a single team slot (party / support / dispatch / boss).
export const PartySlotCard = ({
  label, instanceId, name, color, meta, droppable, accent, onAssign, onRemove,
}: PartySlotCardProps) => {
  if (!instanceId) {
    return (
      <button
        onClick={droppable ? onAssign : undefined}
        disabled={!droppable}
        className={`min-h-[60px] flex-1 rounded-lg border border-dashed px-3 py-2 text-left ${
          droppable
            ? `${accent} cursor-pointer ring-1 ring-inset`
            : 'border-slate-700 bg-slate-900/50'
        }`}
      >
        <div className="text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
        <div className="text-xs text-slate-500">{droppable ? 'Click to place' : 'Empty'}</div>
      </button>
    );
  }
  return (
    <div className={`min-h-[60px] flex-1 rounded-lg border px-3 py-2 ${accent}`}>
      <div className="flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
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
