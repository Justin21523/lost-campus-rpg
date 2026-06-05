import { useEffect } from 'react';
import { useRandomEventStore } from '../stores/randomEventStore';
import type { RandomEventType } from '../types/randomEvent';

const EVENT_ICON: Record<RandomEventType, string> = {
  lost_item: '🎒',
  npc_request: '🙋',
  friendly_yokai: '👻',
  hostile_ambush: '⚔️',
  vending_machine: '🥤',
  shrine_clue: '⛩️',
  mysterious_sound: '🔔',
  pedestrian_rumor: '🗣️',
  classroom_object: '📦',
};

export const RandomEventToast = () => {
  const activeToast = useRandomEventStore((s) => s.activeToast);
  const dismissToast = useRandomEventStore((s) => s.dismissToast);

  useEffect(() => {
    if (!activeToast) return;
    const timer = setTimeout(dismissToast, 5000);
    return () => clearTimeout(timer);
  }, [activeToast, dismissToast]);

  if (!activeToast) return null;

  return (
    <div className="absolute top-24 left-1/2 -translate-x-1/2 z-[70] pointer-events-none w-[min(90vw,28rem)]">
      <div className="bg-amber-500/95 text-gray-900 px-5 py-3 rounded-xl shadow-2xl border-2 border-amber-300 animate-in slide-in-from-top duration-300 flex items-start gap-3">
        <span className="text-3xl leading-none">{EVENT_ICON[activeToast.eventType]}</span>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-widest opacity-70">
            Random Event
          </p>
          <p className="text-base font-bold leading-tight">{activeToast.title}</p>
          <p className="text-sm leading-snug mt-0.5">{activeToast.description}</p>
        </div>
      </div>
    </div>
  );
};
