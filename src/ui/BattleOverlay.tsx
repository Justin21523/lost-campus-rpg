import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Gift,
  Heart,
  HeartPulse,
  RotateCw,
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
import { getEnemyStats } from '../game/yokai/enemyStats';
import { SEED_ITEMS } from '../data/items';
import { useEncounterStore, SOUL_MAX } from '../stores/encounterStore';
import { useInventoryStore } from '../stores/inventoryStore';
import { BATTLE_FRONT_LINE } from '../types/yokaiTeam';
import type { BattleMember, BossPhase } from '../types/encounter';
import {
  BattleIntroCard,
  DamageFloaterLayer,
  EnemySpeechBubble,
  HitFlashOverlay,
  SoultimateCinematicCard,
} from '../game/core/BattleEffects';
import { useTransitionStore } from '../stores/transitionStore';

const BATTLE_ITEM_IDS = ['item_chocolate_bar', 'item_herbal_tea', 'item_bean_bun', 'item_rice_cracker_pack'];

const Bar = ({ current, max, color, label }: { current: number; max: number; color: string; label?: string }) => {
  const pct = max > 0 ? Math.max(0, Math.min(100, (current / max) * 100)) : 0;
  return (
    <div className="w-full">
      {label && (
        <div className="mb-0.5 flex justify-between text-[10px] text-gray-400">
          <span>{label}</span>
          <span className="tabular-nums">{current}/{max}</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-800">
        <div className={`h-full rounded-full transition-all duration-300 ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

const ActionButton = ({ label, sub, icon, onClick, disabled }: { label: string; sub?: string; icon: ReactNode; onClick: () => void; disabled?: boolean }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="group flex min-h-16 flex-col items-center justify-center rounded-md border border-slate-700 bg-slate-950/90 px-3 py-2 text-white shadow-lg backdrop-blur transition-all hover:border-cyan-400 hover:bg-slate-900 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
  >
    <span className="mb-1 text-cyan-300 transition-colors group-hover:text-cyan-100">{icon}</span>
    <span className="text-xs font-black uppercase tracking-wide">{label}</span>
    {sub && <span className="mt-0.5 text-center text-[11px] font-normal text-gray-400">{sub}</span>}
  </button>
);

const getBossPhaseLabel = (phase: BossPhase | null): string => {
  if (phase === 3) return 'Phase 3: Final Burst';
  if (phase === 2) return 'Phase 2: Pressure';
  if (phase === 1) return 'Phase 1: Guarded';
  return '';
};

const MemberCard = ({ m, front, big }: { m: BattleMember; front: boolean; big: boolean }) => {
  const soulReady = m.soul >= SOUL_MAX && !m.fainted;
  return (
    <div
      className={`rounded-lg border px-2 py-1.5 ${big ? 'min-w-[8.5rem]' : 'min-w-[7rem]'} ${
        m.fainted
          ? 'border-slate-800 bg-slate-950/60 opacity-45'
          : front
            ? 'border-cyan-600/60 bg-slate-900/85'
            : 'border-slate-700 bg-slate-900/45'
      }`}
    >
      <div className="mb-1 flex items-center gap-1.5">
        <span className="h-3 w-3 shrink-0 rounded-full ring-1 ring-white/20" style={{ backgroundColor: m.color }} />
        <span className="truncate text-xs font-bold text-slate-100">{m.name}</span>
        <span className="ml-auto shrink-0 text-[10px] text-slate-500">Lv{m.level}</span>
      </div>
      <Bar current={m.hp} max={m.maxHp} color={m.hp / m.maxHp < 0.3 ? 'bg-red-500' : 'bg-emerald-400'} label="HP" />
      <div className="mt-1">
        <Bar current={m.soul} max={SOUL_MAX} color={soulReady ? 'bg-yellow-300' : 'bg-amber-500/70'} />
      </div>
      {soulReady && <div className="mt-0.5 text-center text-[9px] font-black uppercase tracking-wider text-yellow-300">Soul Ready</div>}
      {m.fainted && <div className="mt-0.5 text-center text-[9px] font-black uppercase tracking-wider text-red-400">Fainted</div>}
    </div>
  );
};

const RewardLine = ({ icon, label, value, tone }: { icon: ReactNode; label: string; value: string; tone: 'cyan' | 'yellow' | 'green' | 'rose' | 'purple' }) => {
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
    isInEncounter, currentEnemyId, battlePhase, enemyHp, enemyMaxHp, enemyName, bossPhase,
    members, battleLog, rewardItemId, rewardSummary, visualEventId, visualEventType, lastDamageResult,
    attackEnemy, castSoultimate, guard, consumeBattleItem, rotateWheel, analyze, run, endEncounter,
  } = useEncounterStore();
  const itemQty = useInventoryStore((s) => s.items);
  const [picker, setPicker] = useState<'none' | 'soul' | 'item'>('none');

  // Intro card — visible for 1.8s when a new enemy appears.
  const [showIntro, setShowIntro] = useState(false);
  const lastEnemyRef = useRef<string | null>(null);
  useEffect(() => {
    if (currentEnemyId && currentEnemyId !== lastEnemyRef.current) {
      lastEnemyRef.current = currentEnemyId;
      setShowIntro(true);
      const t = setTimeout(() => setShowIntro(false), 1800);
      return () => clearTimeout(t);
    }
  }, [currentEnemyId]);

  // Soultimate cinematic — shown for 1.5s on PlayerSkill visual event.
  const [soulCinematic, setSoulCinematic] = useState<{ yokaiName: string; skillName: string; yokaiColor: string } | null>(null);
  const lastSoulEventRef = useRef(-1);
  useEffect(() => {
    if (visualEventType !== 'PlayerSkill' || visualEventId === lastSoulEventRef.current) return;
    lastSoulEventRef.current = visualEventId;
    const front = members.filter((m) => !m.fainted).slice(0, 3);
    // Find the member that just cast — the one whose soul was drained (soul = 0 after cast).
    const caster = front.find((m) => m.soul === 0) ?? front[0];
    if (!caster) return;
    setSoulCinematic({ yokaiName: caster.name, skillName: 'Soultimate', yokaiColor: caster.color });
    const t = setTimeout(() => setSoulCinematic(null), 1500);
    return () => clearTimeout(t);
  }, [visualEventId, visualEventType]);

  const handleReturnToOverworld = () => {
    useTransitionStore.getState().trigger();
    endEncounter();
  };

  if (!isInEncounter || !currentEnemyId) return null;
  const enemyStats = getEnemyStats(currentEnemyId);
  if (!enemyStats) return null;

  const boss = SEED_BOSS_ENCOUNTERS.find((entry) => entry.enemyYokaiId === currentEnemyId);
  const isBoss = !!boss;
  const summaryItem = rewardSummary?.itemRewardId ? SEED_ITEMS.find((i) => i.id === rewardSummary.itemRewardId) : null;
  const rewardItem = rewardItemId ? SEED_ITEMS.find((i) => i.id === rewardItemId) : null;

  const isPlayerTurn = battlePhase === 'PlayerTurn';
  const isOver = battlePhase === 'Victory' || battlePhase === 'Defeat' || battlePhase === 'Fled';
  const turnLabel = battlePhase === 'PlayerTurn' ? 'Your Turn' : battlePhase === 'Resolving' ? 'Resolving' : battlePhase === 'EnemyTurn' ? `${enemyName} Turn` : battlePhase;

  // Front line = first BATTLE_FRONT_LINE living members; reserve = the rest.
  const living = members.filter((m) => !m.fainted);
  const frontIds = new Set(living.slice(0, BATTLE_FRONT_LINE).map((m) => m.instanceId));
  const front = members.filter((m) => frontIds.has(m.instanceId));
  const reserve = members.filter((m) => !frontIds.has(m.instanceId));
  const soulReadyFront = front.filter((m) => m.soul >= SOUL_MAX && !m.fainted);
  const availableItems = BATTLE_ITEM_IDS.filter((id) => (itemQty[id] ?? 0) > 0);

  const choose = (fn: () => void) => () => { setPicker('none'); fn(); };

  return (
    <div className="pointer-events-none absolute inset-0 z-50 text-white">
      {/* Battle intro card */}
      <BattleIntroCard enemyName={enemyStats.displayName} isBoss={isBoss} visible={showIntro} />

      {/* Soultimate cinematic */}
      {soulCinematic && (
        <SoultimateCinematicCard
          yokaiName={soulCinematic.yokaiName}
          skillName={soulCinematic.skillName}
          yokaiColor={soulCinematic.yokaiColor}
          visible
        />
      )}

      {/* Floating damage numbers */}
      <DamageFloaterLayer
        visualEventId={visualEventId}
        visualEventType={visualEventType}
        lastDamageResult={lastDamageResult}
      />

      {/* Red screen flash when enemy attacks */}
      <HitFlashOverlay visualEventId={visualEventId} visualEventType={visualEventType} />

      {/* Enemy speech bubble */}
      <EnemySpeechBubble
        battlePhase={battlePhase}
        visualEventId={visualEventId}
        visualEventType={visualEventType}
        bossPhase={bossPhase}
        speechDef={enemyStats.speechDef}
        enemyName={enemyStats.displayName}
      />
      {/* Enemy panel */}
      <header className="pointer-events-auto absolute left-4 right-4 top-4">
        <div className="mx-auto max-w-2xl rounded-lg border border-red-700/50 bg-slate-950/75 p-3 shadow-2xl backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="text-sm font-black text-red-100">{enemyStats.displayName}</span>
            <span className="text-xs uppercase tracking-wide text-red-400">{boss ? 'Boss Target' : 'Hostile Target'}</span>
          </div>
          <Bar current={enemyHp} max={enemyMaxHp} color="bg-red-500" label="HP" />
          {boss && bossPhase && (
            <div className="mt-2 rounded border border-purple-500/40 bg-purple-950/60 px-2 py-1 text-xs text-purple-200">{getBossPhaseLabel(bossPhase)}</div>
          )}
          <p className="mt-2 text-center text-xl font-black text-yellow-300">{turnLabel}</p>
        </div>
      </header>

      {/* Yokai wheel */}
      {!isOver && (
        <div className="pointer-events-auto absolute left-1/2 top-44 -translate-x-1/2">
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-end gap-2">
              {front.map((m) => <MemberCard key={m.instanceId} m={m} front big />)}
            </div>
            {reserve.length > 0 && (
              <>
                <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-500">Reserve</div>
                <div className="flex gap-2">
                  {reserve.map((m) => <MemberCard key={m.instanceId} m={m} front={false} big={false} />)}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <section className="pointer-events-auto absolute bottom-4 left-4 right-4 grid gap-3 lg:grid-cols-[1fr_27rem]">
        {/* Log */}
        <div className="rounded-lg border border-slate-700/80 bg-slate-950/82 p-4 shadow-2xl backdrop-blur-md">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <h2 className="text-sm font-black uppercase tracking-[0.22em] text-slate-200">Battle Log</h2>
            <div className="flex gap-2 text-xs">
              <span className="rounded border border-red-500/40 bg-red-950/40 px-2 py-1 text-red-200">ATK {enemyStats.attack}</span>
              <span className="rounded border border-blue-500/40 bg-blue-950/40 px-2 py-1 text-blue-200">DEF {enemyStats.defense}</span>
            </div>
          </div>
          <div className="min-h-24 rounded-md border border-slate-800 bg-black/35 p-3">
            {battleLog.slice(-4).map((line, i, arr) => (
              <p key={`${line}-${i}`} className={`text-sm leading-6 ${i === arr.length - 1 ? 'text-white' : 'text-slate-500'}`}>{line}</p>
            ))}
          </div>
        </div>

        {/* Command deck */}
        <div className="rounded-lg border border-cyan-700/50 bg-slate-950/90 p-4 shadow-2xl backdrop-blur-md">
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-black uppercase tracking-[0.22em] text-cyan-200">Command Deck</h2>
              {front[0] && (
                <span className="flex items-center gap-1 rounded-full border border-yellow-500/40 bg-yellow-950/40 px-2 py-0.5 text-[10px] font-bold text-yellow-300">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-yellow-400" />
                  {front[0].name}
                </span>
              )}
            </div>
            {picker !== 'none' && (
              <button onClick={() => setPicker('none')} className="text-xs text-slate-400 hover:text-white">Cancel</button>
            )}
          </div>

          {isPlayerTurn && picker === 'none' && (
            <div className="grid grid-cols-3 gap-3">
              <ActionButton label="Attack" icon={<Swords className="h-5 w-5" />} onClick={attackEnemy} />
              <ActionButton label="Soultimate" sub={`${soulReadyFront.length} ready`} icon={<Sparkles className="h-5 w-5" />} onClick={() => setPicker('soul')} disabled={soulReadyFront.length === 0} />
              <ActionButton label="Guard" icon={<Shield className="h-5 w-5" />} onClick={guard} />
              <ActionButton label="Item" sub={`${availableItems.length} kinds`} icon={<HeartPulse className="h-5 w-5" />} onClick={() => setPicker('item')} disabled={availableItems.length === 0} />
              <ActionButton label="Rotate" sub="free" icon={<RotateCw className="h-5 w-5" />} onClick={rotateWheel} disabled={members.length <= 1} />
              <ActionButton label="Analyze" sub="free" icon={<Search className="h-5 w-5" />} onClick={analyze} />
              <ActionButton label="Run" icon={<Wind className="h-5 w-5" />} onClick={run} />
            </div>
          )}

          {isPlayerTurn && picker === 'soul' && (
            <div className="space-y-2">
              <p className="text-xs text-slate-400">Choose a yokai to unleash its Soultimate:</p>
              {soulReadyFront.map((m) => (
                <button key={m.instanceId} onClick={choose(() => castSoultimate(m.instanceId))} className="flex w-full items-center gap-2 rounded-md border border-yellow-600/50 bg-yellow-950/20 px-3 py-2 text-left hover:bg-yellow-900/30">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: m.color }} />
                  <span className="text-sm font-bold text-yellow-100">{m.name}</span>
                  <Sparkles className="ml-auto h-4 w-4 text-yellow-300" />
                </button>
              ))}
            </div>
          )}

          {isPlayerTurn && picker === 'item' && (
            <div className="space-y-2">
              <p className="text-xs text-slate-400">Use a recovery item on your weakest front yokai:</p>
              {availableItems.map((id) => {
                const item = SEED_ITEMS.find((i) => i.id === id);
                return (
                  <button key={id} onClick={choose(() => consumeBattleItem(id))} className="flex w-full items-center gap-2 rounded-md border border-emerald-600/50 bg-emerald-950/20 px-3 py-2 text-left hover:bg-emerald-900/30">
                    <HeartPulse className="h-4 w-4 text-emerald-300" />
                    <span className="text-sm font-bold text-emerald-100">{item?.name ?? id}</span>
                    <span className="ml-auto text-xs text-slate-400">×{itemQty[id]}</span>
                  </button>
                );
              })}
            </div>
          )}

          {(battlePhase === 'Resolving' || battlePhase === 'EnemyTurn') && (
            <div className="flex min-h-32 items-center justify-center rounded-lg border border-cyan-700/40 bg-cyan-950/30 text-center">
              <p className="text-lg font-black text-cyan-200">{battlePhase === 'EnemyTurn' ? `${enemyName} strikes...` : 'Resolving...'}</p>
            </div>
          )}

          {isOver && (
            <div className="flex min-h-32 flex-col gap-3">
              <h3 className={`text-center text-3xl font-black ${battlePhase === 'Victory' ? 'text-yellow-300' : battlePhase === 'Fled' ? 'text-gray-300' : 'text-red-400'}`}>
                {battlePhase === 'Victory' ? 'Victory!' : battlePhase === 'Fled' ? 'Escaped safely.' : 'Defeat...'}
              </h3>

              {battlePhase === 'Victory' && rewardSummary?.befriended && (
                <div className="rounded-md border-2 border-emerald-400 bg-emerald-950/40 px-4 py-3 text-center">
                  <p className="text-lg font-black text-emerald-200">🎉 {rewardSummary.befriendedName} befriended you!</p>
                  <p className="text-xs text-emerald-300/80">Added to your collection — organise it with [G] / [V].</p>
                </div>
              )}

              {battlePhase === 'Victory' && rewardSummary && (
                <div className="grid gap-2">
                  <RewardLine icon={<TrendingUp className="h-4 w-4" />} label="Player EXP" value={`+${rewardSummary.expGained} EXP`} tone="yellow" />
                  <RewardLine icon={<Sparkles className="h-4 w-4" />} label="Party" value="Your yokai gained battle EXP" tone="cyan" />
                  <RewardLine icon={<Heart className="h-4 w-4" />} label="Friendship" value={`+${rewardSummary.friendshipGained} points`} tone="rose" />
                  <RewardLine icon={<BookOpen className="h-4 w-4" />} label="Codex" value={rewardSummary.codexDiscovered ? 'New discovery recorded' : 'Existing entry updated'} tone="cyan" />
                  <RewardLine icon={<Gift className="h-4 w-4" />} label="Drop" value={summaryItem?.name ?? rewardSummary.itemRewardId ?? 'No item drop'} tone={rewardSummary.itemRewardId ? 'green' : 'purple'} />
                  <RewardLine icon={<Target className="h-4 w-4" />} label="Daily" value={rewardSummary.dailyWinProgress ? `${rewardSummary.dailyWinProgress.currentCount}/${rewardSummary.dailyWinProgress.targetCount} wins${rewardSummary.dailyWinProgress.completed ? ' complete' : ''}` : 'No daily battle task'} tone="purple" />
                </div>
              )}

              {battlePhase === 'Victory' && !rewardSummary && rewardItemId && (
                <p className="text-center text-sm text-yellow-300">Obtained: {rewardItem?.name ?? rewardItemId}</p>
              )}

              {battlePhase === 'Defeat' && (
                <div className="space-y-1.5 text-center">
                  <p className="text-sm text-slate-300">Your team was knocked out. They recovered just enough to keep going.</p>
                  {members.every((m) => m.hp <= 1) && !availableItems.length && (
                    <p className="text-xs text-amber-400">Tip: find a rest spot or use items to fully recover.</p>
                  )}
                </div>
              )}

              <button onClick={handleReturnToOverworld} className="mt-1 rounded-md bg-cyan-700 px-8 py-2 font-bold text-white shadow-lg transition-colors hover:bg-cyan-600">
                Return to Overworld
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
