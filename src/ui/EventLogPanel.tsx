import { ScrollText, Sparkles } from 'lucide-react';
import { SEED_AREAS } from '../data/areas';
import { useRandomEventStore } from '../stores/randomEventStore';
import { useWorldClockStore } from '../stores/worldClockStore';
import type { RandomEventType } from '../types/randomEvent';
import { PanelShell } from './PanelShell';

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

  return (
    <PanelShell
      isOpen={isOpen}
      onClose={onClose}
      title="Event Log"
      subtitle={`${timeOfDay} · ${weather}`}
      accent="amber"
      size="lg"
      icon={<ScrollText className="h-5 w-5" />}
    >
        <div>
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
                    {entry.llmNarration && (
                      <div className="mt-1.5 rounded border border-violet-700/30 bg-violet-950/15 px-2 py-1.5">
                        <div className="mb-0.5 flex items-center gap-1">
                          <Sparkles className="h-3 w-3 text-violet-400" />
                          <span className="text-[9px] font-semibold uppercase tracking-widest text-violet-400">
                            LLM Narration
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-violet-200">{entry.llmNarration}</p>
                        {entry.llmFollowUpHint && (
                          <p className="mt-0.5 text-[10px] italic text-slate-500">
                            → {entry.llmFollowUpHint}
                          </p>
                        )}
                      </div>
                    )}
                    <p className="text-[11px] text-gray-500 mt-1">
                      {areaName(entry.zoneId)} · {formatTime(entry.firedAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
    </PanelShell>
  );
};
