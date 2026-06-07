import { useState } from 'react';
import { ChevronUp, ChevronDown, MapPin, Clock } from 'lucide-react';
import { usePlayerStore } from '../stores/playerStore';
import { useWorldClockStore } from '../stores/worldClockStore';
import { useUiStore } from '../stores/uiStore';
import { useMergedAreas } from '../game/generation/runtime/generatedRuntime';

const TIME_ICONS: Record<string, string> = {
  dawn: '🌅',
  day: '☀️',
  evening: '🌇',
  night: '🌙',
};

export const MiniMapHUD = () => {
  const [expanded, setExpanded] = useState(false);
  const currentAreaId = usePlayerStore((s) => s.currentAreaId);
  // Select only the fields we render (NOT the whole store) so the minimap doesn't re-render every
  // frame as timeMinutes ticks — that per-frame churn fed the update-depth overflow.
  const timeOfDay = useWorldClockStore((s) => s.timeOfDay);
  const weather = useWorldClockStore((s) => s.weather);
  const togglePanel = useUiStore((s) => s.togglePanel);
  const allAreas = useMergedAreas();

  const currentArea = allAreas.find((a) => a.id === currentAreaId);
  const connectedAreas = currentArea?.connectedAreas
    ?.map((id) => allAreas.find((a) => a.id === id))
    .filter(Boolean) ?? [];

  return (
    <div
      className="pointer-events-auto absolute bottom-4 right-4 z-30 w-52 rounded-xl border border-slate-500/70 bg-slate-900/85 backdrop-blur-md shadow-2xl"
    >
      {/* Header row */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left"
      >
        <MapPin className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
        <span className="min-w-0 flex-1 truncate text-xs font-black text-slate-100">
          {currentArea?.name ?? currentAreaId}
        </span>
        <span className="text-base leading-none">{TIME_ICONS[timeOfDay] ?? '☀️'}</span>
        {expanded ? (
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        ) : (
          <ChevronUp className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        )}
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div className="border-t border-slate-700/60 px-3 pb-3 pt-2">
          <div className="mb-2 flex items-center gap-1.5 text-xs text-slate-300">
            <Clock className="h-3 w-3" />
            <span className="capitalize">{timeOfDay}</span>
            {weather !== 'clear' && (
              <span className="ml-1 capitalize text-sky-300">{weather}</span>
            )}
          </div>

          {connectedAreas.length > 0 && (
            <>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">Connections</p>
              <ul className="space-y-0.5">
                {connectedAreas.slice(0, 5).map((area) => area && (
                  <li key={area.id} className="flex items-center gap-1.5">
                    <span className="h-1 w-1 shrink-0 rounded-full bg-cyan-400" />
                    <span className="truncate text-xs text-slate-200">{area.name}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          <button
            onClick={() => togglePanel('map')}
            className="mt-2.5 w-full rounded-md border border-cyan-600/60 bg-cyan-900/40 py-1 text-[10px] font-bold uppercase tracking-widest text-cyan-200 hover:bg-cyan-800/50 transition-colors"
          >
            Open Map [M]
          </button>
        </div>
      )}
    </div>
  );
};
