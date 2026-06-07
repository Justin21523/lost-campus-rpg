import { useWorldClockStore, formatClock } from '../stores/worldClockStore';
import { useAudioStore } from '../stores/audioStore';
import type { TimeOfDay } from '../types/randomEvent';
import type { Weather } from '../stores/worldClockStore';

const TIME_ICON: Record<TimeOfDay, string> = {
  dawn: '🌅',
  day: '☀️',
  evening: '🌆',
  night: '🌙',
};

const WEATHER_ICON: Record<Weather, string> = {
  clear: '☀️',
  rain: '🌧️',
  fog: '🌫️',
};

export const WorldClockHUD = () => {
  const timeMinutes = useWorldClockStore((s) => s.timeMinutes);
  const timeOfDay = useWorldClockStore((s) => s.timeOfDay);
  const weather = useWorldClockStore((s) => s.weather);
  const audioEnabled = useAudioStore((s) => s.audioEnabled);
  const particlesEnabled = useAudioStore((s) => s.particlesEnabled);

  return (
    <div className="absolute top-4 right-4 z-10 pointer-events-none flex flex-col items-end gap-1">
      <div className="bg-slate-900/80 backdrop-blur-md text-white rounded-lg px-3 py-1.5 flex items-center gap-3 text-sm font-semibold border border-slate-500/70 shadow-xl">
        <span className="flex items-center gap-1 tabular-nums">
          {TIME_ICON[timeOfDay]} {formatClock(timeMinutes)}
        </span>
        <span className="text-slate-500">·</span>
        <span className="capitalize">{timeOfDay}</span>
        <span className="text-slate-500">·</span>
        <span className="flex items-center gap-1 capitalize">
          {WEATHER_ICON[weather]} {weather}
        </span>
      </div>
      <div className="bg-slate-800/80 backdrop-blur-md text-slate-100 rounded-md px-2.5 py-1 flex items-center gap-2 text-xs font-medium border border-slate-500/60 shadow-xl">
        <span>{audioEnabled ? '🔊 Audio' : '🔇 Audio'}</span>
        <span className="text-slate-500">·</span>
        <span>{particlesEnabled ? '✨ FX' : '◦ FX'}</span>
      </div>
    </div>
  );
};
