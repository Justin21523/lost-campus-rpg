import { HeartPulse, Search, Shield, Sparkles, Swords, Wind } from 'lucide-react';
import type { ReactNode } from 'react';
import { SEED_ENEMIES } from '../data/enemies';
import { SEED_BOSS_ENCOUNTERS } from '../data/encounters';
import { SEED_ITEMS } from '../data/items';
import { useEncounterStore } from '../stores/encounterStore';
import type { BossPhase } from '../types/encounter';
import type { BattleAction } from '../types/encounter';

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
      <div className="flex justify-between text-xs text-gray-400 mb-1">
        <span>HP</span>
        <span className="tabular-nums">
          {current} / {max}
        </span>
      </div>
      <div className="h-3 w-full rounded-full bg-gray-700 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

const Combatant = ({
  name,
  side,
  hp,
  maxHp,
  active,
  isBoss = false,
}: {
  name: string;
  side: 'player' | 'enemy';
  hp: number;
  maxHp: number;
  active: boolean;
  isBoss?: boolean;
}) => {
  const isPlayer = side === 'player';
  const shellColor = isPlayer
    ? 'border-cyan-400/70 bg-cyan-950/70 shadow-cyan-500/20'
    : isBoss
      ? 'border-purple-400/70 bg-purple-950/70 shadow-purple-500/20'
      : 'border-red-400/70 bg-red-950/70 shadow-red-500/20';
  const coreColor = isPlayer
    ? 'from-cyan-300 to-blue-600'
    : isBoss
      ? 'from-fuchsia-400 to-red-800'
      : 'from-red-300 to-rose-700';

  return (
    <div className={`flex w-full max-w-xs flex-col gap-3 ${isPlayer ? 'items-start' : 'items-end'}`}>
      <div className={`w-full rounded-lg border bg-gray-950/80 p-3 shadow-xl ${active ? 'border-yellow-300/70' : 'border-gray-700/70'}`}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-white">{name}</span>
          <span className="rounded bg-gray-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gray-300">
            {isPlayer ? 'Researcher' : isBoss ? 'Boss' : 'Hostile'}
          </span>
        </div>
        <HpBar current={hp} max={maxHp} color={isPlayer ? 'bg-cyan-400' : 'bg-red-500'} />
      </div>

      <div className={`relative flex aspect-square w-40 items-center justify-center rounded-full border-4 shadow-2xl ${shellColor} ${active ? 'scale-105' : ''} transition-transform duration-300 sm:w-52`}>
        <div className={`absolute inset-4 rounded-full bg-gradient-to-br ${coreColor} opacity-80`} />
        <div className="absolute inset-8 rounded-full border border-white/20 bg-white/10" />
        <span className="relative px-4 text-center text-sm font-black uppercase tracking-wide text-white drop-shadow sm:text-base">
          {name}
        </span>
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
    className="group flex min-h-20 flex-col items-center justify-center rounded-lg border border-gray-700 bg-gray-900 px-3 py-3 text-white shadow-lg transition-all hover:border-cyan-400 hover:bg-gray-800 active:scale-95"
  >
    <span className="mb-1 text-cyan-300 transition-colors group-hover:text-cyan-100">{icon}</span>
    <span className="text-sm font-black uppercase tracking-wide">{label}</span>
    {sub && <span className="mt-0.5 text-center text-xs font-normal text-gray-400">{sub}</span>}
  </button>
);

const getBossPhaseLabel = (phase: BossPhase | null): string => {
  if (phase === 3) return 'Phase 3: Final Burst';
  if (phase === 2) return 'Phase 2: Pressure';
  if (phase === 1) return 'Phase 1: Guarded';
  return '';
};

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
          ? 'border-cyan-500/60 bg-cyan-950/50 text-cyan-200'
          : 'border-gray-700 bg-gray-900 text-gray-500'
    }`}
  >
    {label}
  </div>
);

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

  const isPlayerTurn = battlePhase === 'PlayerTurn';
  const isOver =
    battlePhase === 'Victory' || battlePhase === 'Defeat' || battlePhase === 'Fled';
  const isResolving = battlePhase === 'Resolving';

  const act = (action: BattleAction) => () => performPlayerAction(action);
  const turnLabel =
    battlePhase === 'PlayerTurn'
      ? 'Your Turn'
      : battlePhase === 'Resolving'
        ? 'Resolving'
      : battlePhase === 'EnemyTurn'
        ? `${enemyStats.displayName} Turn`
        : battlePhase;

  return (
    <div className="absolute inset-0 z-50 overflow-hidden bg-[#090b12] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(14,165,233,0.22),transparent_35%),radial-gradient(circle_at_80%_40%,rgba(168,85,247,0.22),transparent_35%),linear-gradient(180deg,#111827_0%,#090b12_55%,#020617_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(180deg,transparent_0%,rgba(15,23,42,0.9)_45%),repeating-linear-gradient(90deg,rgba(148,163,184,0.08)_0_1px,transparent_1px_64px)]" />

      <div className="relative flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-white/10 bg-black/30 px-5 py-3 backdrop-blur">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-cyan-300">
              Battle Stage
            </p>
            <h1 className="text-xl font-black text-white sm:text-2xl">
              {boss ? 'Boss Encounter' : 'Campus Encounter'}
            </h1>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-[0.2em] text-gray-400">Status</p>
            <p className="text-lg font-black text-yellow-300">{turnLabel}</p>
          </div>
        </header>

        <main className="flex min-h-0 flex-1 flex-col justify-between px-4 py-4 sm:px-8">
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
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
            <TimelineStep
              label="Enemy"
              active={battlePhase === 'EnemyTurn'}
              done={isOver}
            />
          </div>

          <section className="grid flex-1 grid-cols-[1fr_auto_1fr] items-center gap-3">
            <Combatant
              name="You"
              side="player"
              hp={playerHp}
              maxHp={playerMaxHp}
              active={battlePhase === 'PlayerTurn'}
            />

            <div className="flex flex-col items-center gap-3">
              <div className="rounded-full border border-yellow-400/50 bg-black/70 px-4 py-2 text-lg font-black text-yellow-200 shadow-xl">
                VS
              </div>
              <div className="hidden h-28 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent sm:block" />
            </div>

            <div className="flex justify-end">
              <Combatant
                name={enemyStats.displayName}
                side="enemy"
                hp={enemyHp}
                maxHp={enemyMaxHp}
                active={battlePhase === 'EnemyTurn'}
                isBoss={!!boss}
              />
            </div>
          </section>

          <section className="grid gap-3 lg:grid-cols-[1fr_22rem]">
            <div className="rounded-lg border border-gray-700/80 bg-gray-950/85 p-4 shadow-2xl">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-white">{enemyStats.displayName}</h2>
                  <p className="text-xs text-gray-400">
                    {boss ? 'Boss placeholder encounter' : 'Hostile placeholder encounter'}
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

              {boss && bossPhase && (
                <div className="mb-3 flex items-center justify-between rounded-md border border-purple-500/40 bg-purple-950/40 px-3 py-2 text-sm">
                  <span className="font-bold text-purple-200">{getBossPhaseLabel(bossPhase)}</span>
                  <span className="text-purple-300">HP thresholds 50% / 20%</span>
                </div>
              )}

              <div className="min-h-24 rounded-md border border-gray-800 bg-black/35 p-3">
                {battleLog.length === 0 ? (
                  <p className="text-sm italic text-gray-600">Encounter started.</p>
                ) : (
                  battleLog.slice(-4).map((line, i, arr) => (
                    <p
                      key={`${line}-${i}`}
                      className={`text-sm leading-6 ${
                        i === arr.length - 1 ? 'text-white' : 'text-gray-500'
                      }`}
                    >
                      {line}
                    </p>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-lg border border-cyan-700/50 bg-gray-950/90 p-4 shadow-2xl">
              {isPlayerTurn && (
                <div className="grid grid-cols-2 gap-3">
                  <ActionButton
                    label="Attack"
                    icon={<Swords className="h-6 w-6" />}
                    onClick={act('Attack')}
                  />
                  <ActionButton
                    label="Skill"
                    sub={enemyStats.playerSkillName}
                    icon={<Sparkles className="h-6 w-6" />}
                    onClick={act('Skill')}
                  />
                  <ActionButton
                    label="Defend"
                    icon={<Shield className="h-6 w-6" />}
                    onClick={act('Defend')}
                  />
                  <ActionButton
                    label="Item"
                    sub="Chocolate Bar"
                    icon={<HeartPulse className="h-6 w-6" />}
                    onClick={act('Item')}
                  />
                  <ActionButton
                    label="Analyze"
                    sub="No turn cost"
                    icon={<Search className="h-6 w-6" />}
                    onClick={act('Analyze')}
                  />
                  <ActionButton
                    label="Run"
                    icon={<Wind className="h-6 w-6" />}
                    onClick={act('Run')}
                  />
                </div>
              )}

              {isResolving && (
                <div className="flex min-h-40 items-center justify-center rounded-lg border border-cyan-700/40 bg-cyan-950/20 text-center">
                  <div>
                    <p className="text-lg font-black text-cyan-200">Resolving action...</p>
                    <p className="mt-1 text-xs text-gray-400">
                      The battle is processing the current move.
                    </p>
                  </div>
                </div>
              )}

              {battlePhase === 'EnemyTurn' && (
                <div className="flex min-h-40 items-center justify-center rounded-lg border border-yellow-700/40 bg-yellow-950/20 text-center">
                  <p className="text-lg font-black text-yellow-300">
                    {enemyStats.displayName} is preparing an attack...
                  </p>
                </div>
              )}

              {isOver && (
                <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-center">
                  <h3
                    className={`text-3xl font-black ${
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

                  {battlePhase === 'Victory' && (
                    <div className="space-y-1 text-sm">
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
                    className="rounded-md bg-cyan-700 px-8 py-2 font-bold text-white shadow-lg transition-colors hover:bg-cyan-600"
                  >
                    Return to Overworld
                  </button>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};
