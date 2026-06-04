import { SEED_YOKAI } from '../data/yokai';
import { SEED_ENEMIES } from '../data/enemies';
import { useEncounterStore } from '../stores/encounterStore';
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

const ActionButton = ({
  label,
  sub,
  colorClass,
  onClick,
}: {
  label: string;
  sub?: string;
  colorClass: string;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className={`flex-1 flex flex-col items-center justify-center py-3 px-2 rounded-lg font-bold text-white shadow-lg transition-all hover:scale-105 active:scale-95 ${colorClass}`}
  >
    <span className="text-base">{label}</span>
    {sub && <span className="text-xs font-normal opacity-75 mt-0.5">{sub}</span>}
  </button>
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
    battleLog,
    rewardItemId,
    performPlayerAction,
    endEncounter,
  } = useEncounterStore();

  if (!isInEncounter || !currentEnemyId) return null;

  const enemy = SEED_YOKAI.find((y) => y.id === currentEnemyId);
  const enemyStats = SEED_ENEMIES[currentEnemyId];
  if (!enemy || !enemyStats) return null;

  const isPlayerTurn = battlePhase === 'PlayerTurn';
  const isOver =
    battlePhase === 'Victory' || battlePhase === 'Defeat' || battlePhase === 'Fled';

  const act = (action: BattleAction) => () => performPlayerAction(action);

  return (
    <div className="absolute inset-0 bg-black/85 z-50 flex flex-col items-center justify-center p-4 gap-4">
      {/* Enemy header */}
      <div className="w-full max-w-3xl bg-gray-900 border border-red-600/50 rounded-xl p-4 shadow-2xl">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h2 className="text-2xl font-bold text-red-400">{enemy.chineseNameTW}</h2>
            <p className="text-gray-400 text-sm">
              {enemy.japaneseName} · {enemy.officialEnglishName}
            </p>
          </div>
          <div className="text-right text-xs text-gray-500 space-y-0.5">
            <p>
              Tribe:{' '}
              <span className="text-blue-300">{enemy.tribeByGame.mainline ?? '?'}</span>
            </p>
            <p>
              Rank:{' '}
              <span className="text-yellow-300">{enemy.rankByGame.mainline ?? '?'}</span>
            </p>
          </div>
        </div>
        <HpBar current={enemyHp} max={enemyMaxHp} color="bg-red-500" />
      </div>

      {/* Arena */}
      <div className="w-full max-w-3xl flex items-center justify-between px-8">
        <div className="flex flex-col items-center gap-3 w-44">
          <div className="w-24 h-24 bg-blue-600/30 border-2 border-blue-500 rounded-lg flex items-center justify-center">
            <span className="text-blue-200 font-bold text-sm">You</span>
          </div>
          <HpBar current={playerHp} max={playerMaxHp} color="bg-green-500" />
        </div>

        <span className="text-gray-600 font-bold text-xl">VS</span>

        <div className="flex flex-col items-center gap-2 w-44">
          <div
            className={`w-28 h-28 bg-red-600/30 border-2 border-red-500 rounded-full flex items-center justify-center ${
              battlePhase === 'EnemyTurn' ? 'animate-pulse' : ''
            }`}
          >
            <span className="text-red-200 font-bold text-sm text-center px-2 leading-tight">
              {enemy.officialEnglishName}
            </span>
          </div>
        </div>
      </div>

      {/* Battle log */}
      <div className="w-full max-w-3xl bg-gray-950 border border-gray-700 rounded-lg p-3 min-h-[5rem]">
        {battleLog.length === 0 ? (
          <p className="text-gray-600 text-sm italic">Encounter started.</p>
        ) : (
          battleLog.slice(-4).map((line, i, arr) => (
            <p
              key={i}
              className={`text-sm leading-6 ${
                i === arr.length - 1 ? 'text-white' : 'text-gray-500'
              }`}
            >
              {line}
            </p>
          ))
        )}
      </div>

      {/* Action area */}
      <div className="w-full max-w-3xl bg-gray-900 border border-yellow-600/40 rounded-xl p-4">
        {isPlayerTurn && (
          <div className="flex gap-3">
            <ActionButton
              label="Attack"
              colorClass="bg-red-700 hover:bg-red-600"
              onClick={act('Attack')}
            />
            <ActionButton
              label="Skill"
              sub="Yokai Pulse"
              colorClass="bg-purple-700 hover:bg-purple-600"
              onClick={act('Skill')}
            />
            <ActionButton
              label="Defend"
              colorClass="bg-blue-700 hover:bg-blue-600"
              onClick={act('Defend')}
            />
            <ActionButton
              label="Run"
              colorClass="bg-gray-700 hover:bg-gray-600"
              onClick={act('Run')}
            />
          </div>
        )}

        {battlePhase === 'EnemyTurn' && (
          <div className="text-center text-yellow-400 text-lg font-bold animate-pulse py-2">
            {enemy.officialEnglishName} is preparing an attack...
          </div>
        )}

        {isOver && (
          <div className="text-center space-y-3">
            <h3
              className={`text-3xl font-bold ${
                battlePhase === 'Victory'
                  ? 'text-yellow-400'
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
                <p className="text-cyan-400">
                  ✦ {enemy.officialEnglishName} added to Codex!
                </p>
                {rewardItemId && (
                  <p className="text-yellow-300">✦ Obtained: {rewardItemId}</p>
                )}
              </div>
            )}

            <button
              onClick={endEncounter}
              className="mt-2 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-8 rounded-lg shadow-lg transition-colors"
            >
              Return to Overworld
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
