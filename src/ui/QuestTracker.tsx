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
    <div className="absolute top-20 right-4 w-72 bg-slate-900/85 backdrop-blur-md text-white p-4 rounded-lg border border-yellow-500/70 pointer-events-none shadow-2xl">
      <h2 className="text-lg font-bold text-yellow-300 mb-3 border-b border-yellow-600/50 pb-1 flex items-center gap-2">
        <span>📜</span> Active Quests
      </h2>
      <div className="space-y-4">
        {activeQuests.map((quest) => (
          <div key={quest.id} className="animate-in fade-in slide-in-from-right-4 duration-300">
            <h3 className="font-bold text-sm text-yellow-100 mb-1">{quest.title}</h3>
            <p className="text-xs text-slate-300 mb-2 italic">{quest.description}</p>
            <ul className="space-y-1.5">
              {quest.objectives.map((obj) => (
                <li key={obj.id} className="text-sm flex items-start gap-2 transition-all duration-300">
                  <span className={`mt-0.5 ${obj.isCompleted ? 'text-green-400' : 'text-slate-400'}`}>
                    {obj.isCompleted ? '✓' : '○'}
                  </span>
                  <span className={`leading-tight ${obj.isCompleted ? 'line-through text-slate-500' : 'text-slate-100'}`}>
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
