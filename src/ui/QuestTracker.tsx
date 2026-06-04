import { useMemo } from 'react';
import { useQuestStore } from '../stores/questStore';

export const QuestTracker = () => {
  const quests = useQuestStore((state) => state.quests);
  const activeQuests = useMemo(
    () => Object.values(quests).filter((quest) => quest.status === 'InProgress'),
    [quests]
  );

  if (activeQuests.length === 0) return null;

  return (
    <div className="absolute top-4 right-4 w-72 bg-gray-900/80 text-white p-4 rounded-lg border border-yellow-600/50 backdrop-blur-sm pointer-events-none shadow-xl">
      <h2 className="text-lg font-bold text-yellow-400 mb-3 border-b border-yellow-600/50 pb-1 flex items-center gap-2">
        <span>📜</span> Active Quests
      </h2>
      <div className="space-y-4">
        {activeQuests.map((quest) => (
          <div key={quest.id} className="animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="font-semibold text-sm text-yellow-200 mb-1">{quest.title}</h3>
            <p className="text-xs text-gray-400 mb-2 italic">{quest.description}</p>
            <ul className="space-y-1.5">
              {quest.objectives.map((obj) => (
                <li key={obj.id} className="text-xs flex items-start gap-2 transition-all duration-300">
                  <span className={`mt-0.5 ${obj.isCompleted ? 'text-green-400' : 'text-gray-500'}`}>
                    {obj.isCompleted ? '✓' : '○'}
                  </span>
                  <span className={`leading-tight ${obj.isCompleted ? 'line-through text-gray-500' : 'text-gray-200'}`}>
                    {obj.description}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};
