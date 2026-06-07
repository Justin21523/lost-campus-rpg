import { useState } from 'react';
import { BookOpen, RefreshCw } from 'lucide-react';
import { useQuestStore } from '../stores/questStore';
import { useProgressionStore } from '../stores/progressionStore';
import { useQuestDirectorStore } from '../stores/questDirectorStore';
import { refillQuestBoard } from '../game/quest/questDirectorEngine';
import type { Quest, QuestObjective } from '../types/quest';
import type { QuestCategory } from '../types/yokaiQuest';
import { evaluateYokaiObjective } from '../game/quest/yokaiQuestEvaluator';
import { PanelShell } from './PanelShell';

interface QuestPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

type Tab = 'board' | 'active' | 'done';

const CATEGORY_BADGE: Record<QuestCategory, string> = {
  main: 'bg-amber-900/50 text-amber-300 border-amber-700',
  side: 'bg-slate-800 text-slate-300 border-slate-600',
  friendship: 'bg-pink-900/40 text-pink-300 border-pink-700',
  dispatch: 'bg-amber-900/40 text-amber-300 border-amber-700',
  boss: 'bg-rose-900/40 text-rose-300 border-rose-700',
  exploration: 'bg-lime-900/40 text-lime-300 border-lime-700',
  daily: 'bg-sky-900/40 text-sky-300 border-sky-700',
  activity: 'bg-cyan-900/40 text-cyan-300 border-cyan-700',
  tutorial: 'bg-violet-900/40 text-violet-300 border-violet-700',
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

const CategoryBadge = ({ quest }: { quest: Quest }) => (
  <>
    {quest.category && (
      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border capitalize ${CATEGORY_BADGE[quest.category]}`}>
        {quest.category}
      </span>
    )}
  </>
);

const QuestEntry = ({ quest }: { quest: Quest }) => (
  <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
    <div className="flex items-start justify-between mb-2 gap-2">
      <h4 className="font-bold text-yellow-200">{quest.title}</h4>
      <div className="flex items-center gap-1.5 shrink-0">
        <CategoryBadge quest={quest} />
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
    {quest.readyToTurnIn && quest.giverNpcId && (
      <p className="mt-2 rounded bg-amber-900/30 px-2 py-1 text-[11px] font-semibold text-amber-300">✓ Done! Report back to {quest.giverNpcId}</p>
    )}
  </div>
);

// Board entry: an offered (NotStarted generated) quest with Accept / Decline.
const BoardQuestEntry = ({ quest, playerLevel }: { quest: Quest; playerLevel: number }) => {
  const underLevel = (quest.requiredPlayerLevel ?? 1) > playerLevel;
  return (
    <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
      <div className="flex items-start justify-between mb-2 gap-2">
        <h4 className="font-bold text-yellow-200">{quest.title}</h4>
        <div className="flex items-center gap-1.5 shrink-0">
          <CategoryBadge quest={quest} />
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${underLevel ? 'bg-rose-900/40 text-rose-300 border-rose-700' : 'bg-slate-800 text-slate-300 border-slate-600'}`}>
            Lv {quest.requiredPlayerLevel ?? 1}+
          </span>
        </div>
      </div>
      <p className="text-xs text-gray-400 italic mb-3">{quest.description}</p>
      <ul className="space-y-1.5 mb-3">
        {quest.objectives.map((obj) => (
          <ObjectiveRow key={obj.id} obj={obj} />
        ))}
      </ul>
      <div className="flex items-center gap-2">
        <button
          onClick={() => useQuestStore.getState().acceptQuest(quest.id)}
          className="rounded-md border border-emerald-700/50 bg-emerald-700/20 px-3 py-1 text-xs font-semibold text-emerald-100 hover:bg-emerald-700/30"
        >
          Accept
        </button>
        <button
          onClick={() => useQuestStore.getState().declineQuest(quest.id)}
          className="rounded-md border border-slate-600 bg-slate-800/70 px-3 py-1 text-xs font-semibold text-slate-200 hover:bg-slate-700"
        >
          Decline
        </button>
        {underLevel && <span className="text-[10px] text-rose-300">Below suggested level, but you can still accept</span>}
        {quest.expReward ? <span className="ml-auto text-[10px] text-slate-400">Reward +{quest.expReward} EXP</span> : null}
      </div>
    </div>
  );
};

const TabBtn = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    onClick={onClick}
    className={`rounded-md px-3 py-1.5 text-xs font-semibold ${active ? 'bg-amber-600/30 text-amber-100' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
  >
    {children}
  </button>
);

export const QuestPanel = ({ isOpen, onClose }: QuestPanelProps) => {
  const quests = useQuestStore((state) => state.quests);
  const playerLevel = useProgressionStore((s) => s.level);
  const directorBusy = useQuestDirectorStore((s) => s.busy);
  const [tab, setTab] = useState<Tab>('board');

  if (!isOpen) return null;

  const arePrereqsMet = useQuestStore.getState().arePrereqsMet;
  const generatedOffered = Object.values(quests).filter((q) => q.source === 'generated' && q.status === 'NotStarted');
  const boardQuests = generatedOffered.filter((q) => arePrereqsMet(q));
  const lockedQuests = generatedOffered.filter((q) => !arePrereqsMet(q)); // chain follow-ups
  const inProgressQuests = Object.values(quests).filter((q) => q.status === 'InProgress');
  const completedQuests = Object.values(quests).filter((q) => q.status === 'Completed');

  return (
    <PanelShell isOpen={isOpen} onClose={onClose} title="Quest Journal" accent="amber" size="lg" icon={<BookOpen className="h-5 w-5" />}>
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <TabBtn active={tab === 'board'} onClick={() => setTab('board')}>Available ({boardQuests.length})</TabBtn>
          <TabBtn active={tab === 'active'} onClick={() => setTab('active')}>In Progress ({inProgressQuests.length})</TabBtn>
          <TabBtn active={tab === 'done'} onClick={() => setTab('done')}>Completed ({completedQuests.length})</TabBtn>
          {tab === 'board' && (
            <button
              onClick={() => { void refillQuestBoard({ force: true }); }}
              disabled={directorBusy}
              className="ml-auto flex items-center gap-1 rounded-md border border-amber-700/50 bg-amber-700/15 px-2.5 py-1 text-xs font-semibold text-amber-100 hover:bg-amber-700/25 disabled:opacity-50"
              title="Refill the board now"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${directorBusy ? 'animate-spin' : ''}`} /> Refill
            </button>
          )}
        </div>

        {tab === 'board' && (
          <>
            {boardQuests.length === 0 ? (
              <p className="text-gray-500 italic text-sm py-6 text-center">No quests available right now — press "Refill" or wait for new ones.</p>
            ) : (
              <div className="space-y-4">
                {boardQuests.map((quest) => (
                  <BoardQuestEntry key={quest.id} quest={quest} playerLevel={playerLevel} />
                ))}
              </div>
            )}
            {lockedQuests.length > 0 && (
              <div className="mt-4 space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">🔒 Follow-up quests (prerequisites required)</h4>
                {lockedQuests.map((quest) => (
                  <div key={quest.id} className="rounded-lg border border-gray-800 bg-gray-900/40 p-3 opacity-60">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">🔒</span>
                      <span className="flex-1 truncate font-semibold text-slate-300">{quest.title}</span>
                      <CategoryBadge quest={quest} />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">{quest.description}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === 'active' && (
          inProgressQuests.length === 0 ? (
            <p className="text-gray-500 italic text-sm py-6 text-center">No active quests.</p>
          ) : (
            <div className="space-y-4">
              {inProgressQuests.map((quest) => (
                <QuestEntry key={quest.id} quest={quest} />
              ))}
            </div>
          )
        )}

        {tab === 'done' && (
          completedQuests.length === 0 ? (
            <p className="text-gray-500 italic text-sm py-6 text-center">No completed quests yet.</p>
          ) : (
            <div className="space-y-4">
              {completedQuests.map((quest) => (
                <QuestEntry key={quest.id} quest={quest} />
              ))}
            </div>
          )
        )}
      </div>
    </PanelShell>
  );
};
