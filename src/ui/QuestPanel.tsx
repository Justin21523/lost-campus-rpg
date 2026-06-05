import { X, BookOpen } from 'lucide-react';
import { useQuestStore } from '../stores/questStore';
import type { Quest, QuestObjective } from '../types/quest';
import type { QuestCategory } from '../types/yokaiQuest';
import { evaluateYokaiObjective } from '../game/quest/yokaiQuestEvaluator';

interface QuestPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORY_BADGE: Record<QuestCategory, string> = {
  main: 'bg-amber-900/50 text-amber-300 border-amber-700',
  side: 'bg-slate-800 text-slate-300 border-slate-600',
  friendship: 'bg-pink-900/40 text-pink-300 border-pink-700',
  dispatch: 'bg-amber-900/40 text-amber-300 border-amber-700',
  boss: 'bg-rose-900/40 text-rose-300 border-rose-700',
  exploration: 'bg-lime-900/40 text-lime-300 border-lime-700',
  daily: 'bg-sky-900/40 text-sky-300 border-sky-700',
};

const ObjectiveRow = ({ obj }: { obj: QuestObjective }) => {
  // Show live progress for yokai-driven objectives (e.g. "2/3").
  const progress = obj.yokaiCondition ? evaluateYokaiObjective(obj.yokaiCondition) : null;
  const showCounter = progress && progress.target > 1;
  return (
    <li className="text-xs flex items-start gap-2">
      <span className={`mt-0.5 ${obj.isCompleted ? 'text-green-400' : 'text-gray-500'}`}>
        {obj.isCompleted ? '✓' : '○'}
      </span>
      <span className={`leading-tight ${obj.isCompleted ? 'line-through text-gray-500' : 'text-gray-200'}`}>
        {obj.description}
        {showCounter && (
          <span className="ml-1.5 text-[10px] font-semibold text-yellow-400">
            ({progress!.current}/{progress!.target})
          </span>
        )}
      </span>
    </li>
  );
};

const QuestEntry = ({ quest }: { quest: Quest }) => (
  <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
    <div className="flex items-start justify-between mb-2 gap-2">
      <h4 className="font-bold text-yellow-200">{quest.title}</h4>
      <div className="flex items-center gap-1.5 shrink-0">
        {quest.category && (
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border capitalize ${CATEGORY_BADGE[quest.category]}`}>
            {quest.category}
          </span>
        )}
        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
          quest.status === 'Completed'
            ? 'bg-green-900/50 text-green-400 border border-green-700'
            : 'bg-yellow-900/50 text-yellow-400 border border-yellow-700'
        }`}>
          {quest.status}
        </span>
      </div>
    </div>
    <p className="text-xs text-gray-400 italic mb-3">{quest.description}</p>
    <ul className="space-y-1.5">
      {quest.objectives.map((obj) => (
        <ObjectiveRow key={obj.id} obj={obj} />
      ))}
    </ul>
  </div>
);

export const QuestPanel = ({ isOpen, onClose }: QuestPanelProps) => {
  const quests = useQuestStore((state) => state.quests);

  if (!isOpen) return null;

  const inProgressQuests = Object.values(quests).filter((q) => q.status === 'InProgress');
  const completedQuests = Object.values(quests).filter((q) => q.status === 'Completed');

  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-yellow-600/50 rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-yellow-600/30">
          <h2 className="text-2xl font-bold text-yellow-400 flex items-center gap-2">
            <BookOpen className="w-6 h-6" /> Quest Journal
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-yellow-500 mb-3">
              In Progress ({inProgressQuests.length})
            </h3>
            {inProgressQuests.length === 0 ? (
              <p className="text-gray-500 italic text-sm">No active quests.</p>
            ) : (
              <div className="space-y-4">
                {inProgressQuests.map((quest) => (
                  <QuestEntry key={quest.id} quest={quest} />
                ))}
              </div>
            )}
          </section>

          <section>
            <h3 className="text-sm font-bold uppercase tracking-wider text-green-500 mb-3">
              Completed ({completedQuests.length})
            </h3>
            {completedQuests.length === 0 ? (
              <p className="text-gray-500 italic text-sm">No completed quests yet.</p>
            ) : (
              <div className="space-y-4">
                {completedQuests.map((quest) => (
                  <QuestEntry key={quest.id} quest={quest} />
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="border-t border-yellow-600/20 px-4 py-3 text-xs text-gray-500">
          Press [J] to close
        </div>
      </div>
    </div>
  );
};
