import { useState } from 'react';
import type { ActivityType } from '../../types/activity';
import { ACTIVITY_TYPES, ACTIVITY_TYPE_LABEL } from '../../types/editorActivity';
import { useEditorActivityStore } from '../../stores/editorActivityStore';
import { usePlayerStore } from '../../stores/playerStore';

const TYPE_COLOR: Record<string, string> = {
  race: '#22c55e', itemRace: '#84cc16', enemyRush: '#ef4444', defenseZone: '#f59e0b',
  collectionRush: '#22d3ee', hideAndSeek: '#ec4899', bossPreparation: '#b91c1c',
};

// Phase 102 — colour-coded activity-type palette. Pick a type → create + auto-select.
export const ActivityPalettePanel = ({ onCreated }: { onCreated?: (id: string) => void }) => {
  const [type, setType] = useState<ActivityType>('race');
  const addActivity = useEditorActivityStore((s) => s.addActivity);
  const areaId = usePlayerStore((s) => s.currentAreaId);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-1">
        {ACTIVITY_TYPES.map((t) => (
          <button key={t} onClick={() => setType(t)} className={`flex items-center gap-1.5 rounded border px-1.5 py-1 text-left text-[11px] ${type === t ? 'border-teal-400 bg-teal-600/20 text-teal-100' : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:bg-slate-700'}`}>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: TYPE_COLOR[t] ?? '#64748b' }} />
            <span className="truncate">{ACTIVITY_TYPE_LABEL[t]}</span>
          </button>
        ))}
      </div>
      <button onClick={() => onCreated?.(addActivity(areaId, type))} className="w-full rounded-md border border-emerald-700/50 bg-emerald-700/20 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-700/30">
        ➕ Create activity here
      </button>
    </div>
  );
};
