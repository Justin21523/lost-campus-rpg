import { ScrollText, X } from 'lucide-react';
import { SEED_AREAS } from '../data/areas';
import { useRandomEventStore } from '../stores/randomEventStore';
import { useWorldClockStore } from '../stores/worldClockStore';
import type { RandomEventType } from '../types/randomEvent';

interface EventLogPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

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

const areaName = (zoneId: string): string =>
  SEED_AREAS.find((a) => a.id === zoneId)?.name ?? zoneId;

const formatTime = (iso: string): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString();
};

export const EventLogPanel = ({ isOpen, onClose }: EventLogPanelProps) => {
  const eventLog = useRandomEventStore((s) => s.eventLog);
  const timeOfDay = useWorldClockStore((s) => s.timeOfDay);
  const weather = useWorldClockStore((s) => s.weather);

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-amber-600/50 rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-amber-600/30">
          <h2 className="text-2xl font-bold text-amber-300 flex items-center gap-2">
            <ScrollText className="w-6 h-6" /> Event Log
            <span className="text-xs font-normal uppercase tracking-widest text-amber-500/70 ml-2">
              {timeOfDay} · {weather}
            </span>
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
            aria-label="Close event log"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto">
          {eventLog.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No events yet. Explore the world — something may happen.
            </p>
          ) : (
            <ul className="space-y-3">
              {eventLog.map((entry, i) => (
                <li
                  key={`${entry.ruleId}-${entry.firedAt}-${i}`}
                  className="bg-gray-800/60 border border-gray-700/60 rounded-lg p-3 flex items-start gap-3"
                >
                  <span className="text-2xl leading-none">{EVENT_ICON[entry.eventType]}</span>
                  <div className="min-w-0">
                    <p className="font-bold text-amber-200">{entry.title}</p>
                    <p className="text-sm text-gray-300 leading-snug">{entry.description}</p>
                    <p className="text-[11px] text-gray-500 mt-1">
                      {areaName(entry.zoneId)} · {formatTime(entry.firedAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
