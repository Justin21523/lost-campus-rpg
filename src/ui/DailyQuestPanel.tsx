import { useEffect } from 'react';
import { CalendarDays, CheckCircle2, Gift } from 'lucide-react';
import { PanelShell } from './PanelShell';
import { SEED_ITEMS } from '../data/items';
import { useDailyQuestStore } from '../stores/dailyQuestStore';
import { autoSave } from '../game/save/autoSave';
import type { DailyQuest } from '../types/dailyQuest';

interface DailyQuestPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const rewardText = (quest: DailyQuest): string => {
  const parts: string[] = [];
  if (quest.reward.exp) parts.push(`${quest.reward.exp} EXP`);

  quest.reward.items?.forEach((reward) => {
    const item = SEED_ITEMS.find((entry) => entry.id === reward.itemId);
    parts.push(`${item?.name ?? reward.itemId} x${reward.quantity}`);
  });

  quest.reward.friendship?.forEach((reward) => {
    parts.push(`${reward.amount} friendship`);
  });

  return parts.join(' · ');
};

export const DailyQuestPanel = ({ isOpen, onClose }: DailyQuestPanelProps) => {
  const {
    lastDailyResetDate,
    progressByQuestId,
    ensureDailyReset,
    claimReward,
    getActiveDailyQuests,
  } = useDailyQuestStore();

  useEffect(() => {
    if (isOpen) {
      ensureDailyReset();
    }
  }, [ensureDailyReset, isOpen]);

  if (!isOpen) return null;

  const activeQuests = getActiveDailyQuests();

  const claim = (questId: string) => {
    if (claimReward(questId)) {
      autoSave();
    }
  };

  return (
    <PanelShell
      isOpen={isOpen}
      onClose={onClose}
      title="Daily Quests"
      subtitle={`Local reset date: ${lastDailyResetDate}`}
      accent="cyan"
      size="lg"
      icon={<CalendarDays className="h-5 w-5" />}
    >
        <div className="space-y-3">
          {activeQuests.map((quest) => {
            const progress = progressByQuestId[quest.id] ?? {
              currentCount: 0,
              claimed: false,
            };
            const isComplete = progress.currentCount >= quest.targetCount;
            const pct = Math.min(100, (progress.currentCount / quest.targetCount) * 100);

            return (
              <div key={quest.id} className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-cyan-100">{quest.title}</h3>
                    <p className="text-xs text-gray-400 mt-1">{quest.description}</p>
                  </div>
                  <span
                    className={`shrink-0 text-xs px-2 py-1 rounded-full border ${
                      progress.claimed
                        ? 'border-green-700 bg-green-950/60 text-green-300'
                        : isComplete
                          ? 'border-yellow-700 bg-yellow-950/60 text-yellow-300'
                          : 'border-gray-600 bg-gray-900 text-gray-400'
                    }`}
                  >
                    {progress.claimed ? 'Claimed' : isComplete ? 'Ready' : 'Open'}
                  </span>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>
                      {progress.currentCount} / {quest.targetCount}
                    </span>
                    <span>{quest.repeatable ? 'Daily repeatable' : 'One-time'}</span>
                  </div>
                  <div className="h-2 rounded-full bg-gray-700 overflow-hidden">
                    <div
                      className="h-full bg-cyan-500 transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="text-xs text-gray-300 flex items-center gap-2">
                    <Gift className="w-4 h-4 text-yellow-300" /> {rewardText(quest)}
                  </p>
                  <button
                    onClick={() => claim(quest.id)}
                    disabled={!isComplete || progress.claimed}
                    className="inline-flex items-center gap-2 rounded-md bg-cyan-700 px-3 py-2 text-sm font-bold text-white transition-colors hover:bg-cyan-600 disabled:cursor-not-allowed disabled:bg-gray-700 disabled:text-gray-400"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Claim
                  </button>
                </div>
              </div>
            );
          })}
        </div>
    </PanelShell>
  );
};
