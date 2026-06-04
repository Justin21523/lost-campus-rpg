import {
  BookOpen,
  Gift,
  Heart,
  HeartPulse,
  Search,
  Shield,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
  Wind,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { SEED_BOSS_ENCOUNTERS } from '../data/encounters';
import { SEED_ENEMIES } from '../data/enemies';
import { SEED_ITEMS } from '../data/items';
import { useEncounterStore } from '../stores/encounterStore';
import type { BattleAction, BossPhase } from '../types/encounter';

const HpBar = ({
  current,
  max,
  color,
}: {
  current: number;
  max: number;
  color: string;
}) => {
  const pct = max > 0 ? Math.max(0, (current / max) * 100) : 0;
  return (
    <div className="w-full">
      <div className="mb-1 flex justify-between text-xs text-gray-400">
        <span>HP</span>
        <span className="tabular-nums">
          {current} / {max}
        </span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-gray-800">
        <div
          className={`h-full rounded-full transition-all duration-300 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

const ActionButton = ({
  label,
  sub,
  icon,
  onClick,
}: {
  label: string;
  sub?: string;
  icon: ReactNode;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className="group flex min-h-16 flex-col items-center justify-center rounded-md border border-slate-700 bg-slate-950/90 px-3 py-2 text-white shadow-lg backdrop-blur transition-all hover:border-cyan-400 hover:bg-slate-900 active:scale-95"
  >
    <span className="mb-1 text-cyan-300 transition-colors group-hover:text-cyan-100">{icon}</span>
    <span className="text-xs font-black uppercase tracking-wide">{label}</span>
    {sub && <span className="mt-0.5 text-center text-[11px] font-normal text-gray-400">{sub}</span>}
  </button>
);

const TimelineStep = ({
  label,
  active,
  done,
}: {
  label: string;
  active: boolean;
  done: boolean;
}) => (
  <div
    className={`rounded-full border px-3 py-1 text-xs font-black uppercase tracking-wide ${
      active
        ? 'border-yellow-300 bg-yellow-300 text-gray-950'
        : done
          ? 'border-cyan-500/60 bg-cyan-950/70 text-cyan-200'
          : 'border-gray-700 bg-gray-950/80 text-gray-500'
    }`}
  >
    {label}
  </div>
);

const getBossPhaseLabel = (phase: BossPhase | null): string => {
  if (phase === 3) return 'Phase 3: Final Burst';
  if (phase === 2) return 'Phase 2: Pressure';
  if (phase === 1) return 'Phase 1: Guarded';
  return '';
};

const RewardLine = ({
  icon,
  label,
  value,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  tone: 'cyan' | 'yellow' | 'green' | 'rose' | 'purple';
}) => {
  const toneClass = {
    cyan: 'border-cyan-700/50 bg-cyan-950/30 text-cyan-200',
    yellow: 'border-yellow-700/50 bg-yellow-950/30 text-yellow-200',
    green: 'border-green-700/50 bg-green-950/30 text-green-200',
    rose: 'border-rose-700/50 bg-rose-950/30 text-rose-200',
    purple: 'border-purple-700/50 bg-purple-950/30 text-purple-200',
  }[tone];

  return (
    <div className={`flex items-center gap-3 rounded-md border px-3 py-2 ${toneClass}`}>
      <span className="shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wide opacity-70">{label}</p>
        <p className="truncate text-sm font-black">{value}</p>
      </div>
    </div>
  );
};

export const BattleOverlay = () => {
  const {
    isInEncounter,
    currentEnemyId,
    battlePhase,
    playerHp,
    playerMaxHp,
    enemyHp,
    enemyMaxHp,
    bossPhase,
    battleLog,
    rewardItemId,
    rewardSummary,
    performPlayerAction,
    endEncounter,
  } = useEncounterStore();

  if (!isInEncounter || !currentEnemyId) return null;

  const enemyStats = SEED_ENEMIES[currentEnemyId];
  if (!enemyStats) return null;

  const boss = SEED_BOSS_ENCOUNTERS.find((entry) => entry.enemyYokaiId === currentEnemyId);
  const rewardItem = rewardItemId
    ? SEED_ITEMS.find((item) => item.id === rewardItemId)
    : null;
  const summaryItem = rewardSummary?.itemRewardId
    ? SEED_ITEMS.find((item) => item.id === rewardSummary.itemRewardId)
    : null;
  const isPlayerTurn = battlePhase === 'PlayerTurn';
  const isResolving = battlePhase === 'Resolving';
  const isOver =
    battlePhase === 'Victory' || battlePhase === 'Defeat' || battlePhase === 'Fled';
  const turnLabel =
    battlePhase === 'PlayerTurn'
      ? 'Your Turn'
      : battlePhase === 'Resolving'
        ? 'Resolving'
        : battlePhase === 'EnemyTurn'
          ? `${enemyStats.displayName} Turn`
          : battlePhase;

  const act = (action: BattleAction) => () => performPlayerAction(action);

  return (
    <div className="pointer-events-none absolute inset-0 z-50 text-white">
      <header className="pointer-events-auto absolute left-4 right-4 top-4">
        <div className="grid gap-3 rounded-lg border border-white/10 bg-slate-950/72 p-3 shadow-2xl backdrop-blur-md lg:grid-cols-[1fr_auto_1fr]">
          <div className="rounded-md border border-cyan-700/50 bg-cyan-950/20 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-black text-cyan-100">Player Unit</span>
              <span className="text-xs uppercase tracking-wide text-cyan-500">Researcher</span>
            </div>
            <HpBar current={playerHp} max={playerMaxHp} color="bg-cyan-400" />
          </div>

          <div className="flex flex-col items-center justify-center px-4 py-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-cyan-300">
              Tactical Battle Stage
            </p>
            <p className="mt-0.5 text-2xl font-black text-yellow-300">{turnLabel}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <TimelineStep
                label="Command"
                active={battlePhase === 'PlayerTurn'}
                done={battlePhase !== 'PlayerTurn' && battlePhase !== 'None'}
              />
              <TimelineStep
                label="Resolve"
                active={battlePhase === 'Resolving'}
                done={battlePhase === 'EnemyTurn' || isOver}
              />
              <TimelineStep label="Enemy" active={battlePhase === 'EnemyTurn'} done={isOver} />
            </div>
          </div>

          <div className="rounded-md border border-red-700/50 bg-red-950/20 p-3">
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-sm font-black text-red-100">{enemyStats.displayName}</span>
              <span className="text-xs uppercase tracking-wide text-red-400">
                {boss ? 'Boss Target' : 'Hostile Target'}
              </span>
            </div>
            <HpBar current={enemyHp} max={enemyMaxHp} color="bg-red-500" />
            {boss && bossPhase && (
              <div className="mt-2 rounded border border-purple-500/40 bg-purple-950/60 px-2 py-1 text-xs text-purple-200">
                {getBossPhaseLabel(bossPhase)} / HP thresholds 50% and 20%
              </div>
            )}
          </div>
        </div>
      </header>

      <section className="pointer-events-auto absolute bottom-4 left-4 right-4 grid gap-3 lg:grid-cols-[1fr_27rem]">
        <div className="rounded-lg border border-slate-700/80 bg-slate-950/82 p-4 shadow-2xl backdrop-blur-md">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <h2 className="text-sm font-black uppercase tracking-[0.22em] text-slate-200">
                Battle Console
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {boss ? 'Boss engagement' : 'Campus encounter'} against {enemyStats.displayName}
              </p>
            </div>
            <div className="flex gap-2 text-xs">
              <span className="rounded border border-red-500/40 bg-red-950/40 px-2 py-1 text-red-200">
                ATK {enemyStats.attack}
              </span>
              <span className="rounded border border-blue-500/40 bg-blue-950/40 px-2 py-1 text-blue-200">
                DEF {enemyStats.defense}
              </span>
            </div>
          </div>

          <div className="min-h-24 rounded-md border border-slate-800 bg-black/35 p-3">
            {battleLog.length === 0 ? (
              <p className="text-sm italic text-slate-600">Encounter started.</p>
            ) : (
              battleLog.slice(-4).map((line, i, arr) => (
                <p
                  key={`${line}-${i}`}
                  className={`text-sm leading-6 ${
                    i === arr.length - 1 ? 'text-white' : 'text-slate-500'
                  }`}
                >
                  {line}
                </p>
              ))
            )}
          </div>
        </div>

        <div className="rounded-lg border border-cyan-700/50 bg-slate-950/90 p-4 shadow-2xl backdrop-blur-md">
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h2 className="text-sm font-black uppercase tracking-[0.22em] text-cyan-200">
                Command Deck
              </h2>
              <p className="mt-1 text-xs text-slate-500">Choose one battle action.</p>
            </div>
          </div>

          {isPlayerTurn && (
            <div className="grid grid-cols-3 gap-3">
              <ActionButton label="Attack" icon={<Swords className="h-5 w-5" />} onClick={act('Attack')} />
              <ActionButton
                label="Skill"
                sub={enemyStats.playerSkillName}
                icon={<Sparkles className="h-5 w-5" />}
                onClick={act('Skill')}
              />
              <ActionButton label="Defend" icon={<Shield className="h-5 w-5" />} onClick={act('Defend')} />
              <ActionButton
                label="Item"
                sub="Chocolate Bar"
                icon={<HeartPulse className="h-5 w-5" />}
                onClick={act('Item')}
              />
              <ActionButton
                label="Analyze"
                sub="No turn cost"
                icon={<Search className="h-5 w-5" />}
                onClick={act('Analyze')}
              />
              <ActionButton label="Run" icon={<Wind className="h-5 w-5" />} onClick={act('Run')} />
            </div>
          )}

          {isResolving && (
            <div className="flex min-h-32 items-center justify-center rounded-lg border border-cyan-700/40 bg-cyan-950/30 text-center">
              <div>
                <p className="text-lg font-black text-cyan-200">Resolving action...</p>
                <p className="mt-1 text-xs text-gray-400">The battle scene is processing the move.</p>
              </div>
            </div>
          )}

          {battlePhase === 'EnemyTurn' && (
            <div className="flex min-h-32 items-center justify-center rounded-lg border border-yellow-700/40 bg-yellow-950/30 text-center">
              <p className="text-lg font-black text-yellow-300">
                {enemyStats.displayName} is preparing an attack...
              </p>
            </div>
          )}

          {isOver && (
            <div className="flex min-h-32 flex-col gap-3">
              <h3
                className={`text-center text-3xl font-black ${
                  battlePhase === 'Victory'
                    ? 'text-yellow-300'
                    : battlePhase === 'Fled'
                      ? 'text-gray-300'
                      : 'text-red-400'
                }`}
              >
                {battlePhase === 'Victory'
                  ? 'Victory!'
                  : battlePhase === 'Fled'
                    ? 'Escaped safely.'
                  : 'Defeat...'}
              </h3>

              {battlePhase === 'Victory' && rewardSummary && (
                <div className="space-y-3">
                  <div className="rounded-md border border-yellow-600/50 bg-yellow-950/20 p-3 text-center">
                    <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-yellow-500">
                      Encounter Cleared
                    </p>
                    <p className="mt-1 text-lg font-black text-yellow-200">
                      {rewardSummary.enemyName}
                    </p>
                  </div>

                  <div className="grid gap-2">
                    <RewardLine
                      icon={<TrendingUp className="h-4 w-4" />}
                      label="Player EXP"
                      value={`+${rewardSummary.expGained} EXP`}
                      tone="yellow"
                    />
                    <RewardLine
                      icon={<Heart className="h-4 w-4" />}
                      label="Friendship"
                      value={`+${rewardSummary.friendshipGained} partner points`}
                      tone="rose"
                    />
                    <RewardLine
                      icon={<BookOpen className="h-4 w-4" />}
                      label="Codex"
                      value={rewardSummary.codexDiscovered ? 'New discovery recorded' : 'Existing entry updated'}
                      tone="cyan"
                    />
                    <RewardLine
                      icon={<Gift className="h-4 w-4" />}
                      label="Drop"
                      value={summaryItem?.name ?? rewardSummary.itemRewardId ?? 'No item drop'}
                      tone={rewardSummary.itemRewardId ? 'green' : 'purple'}
                    />
                    <RewardLine
                      icon={<Target className="h-4 w-4" />}
                      label="Daily Progress"
                      value={
                        rewardSummary.dailyWinProgress
                          ? `${rewardSummary.dailyWinProgress.currentCount}/${rewardSummary.dailyWinProgress.targetCount} battle wins${
                              rewardSummary.dailyWinProgress.completed ? ' complete' : ''
                            }`
                          : 'No daily battle task active'
                      }
                      tone="purple"
                    />
                  </div>
                </div>
              )}

              {battlePhase === 'Victory' && !rewardSummary && (
                <div className="space-y-1 text-center text-sm">
                  <p className="text-cyan-300">Codex discovery recorded.</p>
                  {rewardItemId && (
                    <p className="text-yellow-300">
                      Obtained: {rewardItem?.name ?? rewardItemId}
                    </p>
                  )}
                </div>
              )}

              <button
                onClick={endEncounter}
                className="mt-1 rounded-md bg-cyan-700 px-8 py-2 font-bold text-white shadow-lg transition-colors hover:bg-cyan-600"
              >
                Return to Overworld
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
