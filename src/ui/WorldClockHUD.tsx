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
      <div className="bg-black/45 text-white rounded-lg px-3 py-1.5 flex items-center gap-3 text-sm font-medium backdrop-blur-sm border border-white/10">
        <span className="flex items-center gap-1 tabular-nums">
          {TIME_ICON[timeOfDay]} {formatClock(timeMinutes)}
        </span>
        <span className="opacity-40">·</span>
        <span className="capitalize">{timeOfDay}</span>
        <span className="opacity-40">·</span>
        <span className="flex items-center gap-1 capitalize">
          {WEATHER_ICON[weather]} {weather}
        </span>
      </div>
      <div className="bg-black/35 text-white/80 rounded-md px-2 py-0.5 flex items-center gap-2 text-xs backdrop-blur-sm border border-white/10">
        <span>{audioEnabled ? '🔊 Audio' : '🔇 Audio'}</span>
        <span className="opacity-40">·</span>
        <span>{particlesEnabled ? '✨ FX' : '◦ FX'}</span>
      </div>
    </div>
  );
};
