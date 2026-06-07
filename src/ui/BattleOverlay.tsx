import { useEffect, useState } from 'react';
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
  X,
  Zap,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { SEED_BOSS_ENCOUNTERS } from '../data/encounters';
import { getEnemyStats } from '../game/yokai/enemyStats';
import { getYokaiSkill } from '../data/yokaiSkills';
import { SEED_ITEMS } from '../data/items';
import { useEncounterStore, SOUL_MAX } from '../stores/encounterStore';
import { useInventoryStore } from '../stores/inventoryStore';
import { BATTLE_FRONT_LINE } from '../types/yokaiTeam';
import type { BattleMember, BossPhase, StatusEffect, StatusKind } from '../types/encounter';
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
        <div className="mb-1 flex justify-between text-sm font-semibold text-slate-300">
          <span>{label}</span>
          <span className="tabular-nums">{current}/{max}</span>
        </div>
      )}
      <div className="h-3.5 w-full overflow-hidden rounded-full bg-gray-800 ring-1 ring-black/40">
        <div className={`h-full rounded-full transition-all duration-300 ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

const ActionButton = ({ label, sub, icon, onClick, disabled }: { label: string; sub?: string; icon: ReactNode; onClick: () => void; disabled?: boolean }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className="group flex min-h-[5.5rem] flex-col items-center justify-center gap-1.5 rounded-xl border border-slate-600 bg-slate-950/90 px-3 py-3 text-white shadow-lg backdrop-blur transition-all hover:border-cyan-400 hover:bg-slate-900 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
  >
    <span className="text-cyan-300 transition-colors group-hover:text-cyan-100">{icon}</span>
    <span className="text-base font-black uppercase tracking-wide">{label}</span>
    {sub && <span className="text-center text-xs font-medium text-slate-400">{sub}</span>}
  </button>
);

const getBossPhaseLabel = (phase: BossPhase | null): string => {
  if (phase === 3) return 'Phase 3: Final Burst';
  if (phase === 2) return 'Phase 2: Pressure';
  if (phase === 1) return 'Phase 1: Guarded';
  return '';
};

// Phase 62 — compact status chips (emoji + remaining turns) for member/enemy cards.
const STATUS_META: Record<StatusKind, { label: string; cls: string }> = {
  burn: { label: '🔥', cls: 'text-orange-300' },
  poison: { label: '🧪', cls: 'text-lime-300' },
  defenseDown: { label: 'DEF▼', cls: 'text-rose-300' },
  stun: { label: '💫', cls: 'text-yellow-300' },
  attackUp: { label: 'ATK▲', cls: 'text-amber-300' },
  defenseUp: { label: 'DEF▲', cls: 'text-sky-300' },
  regen: { label: '✚', cls: 'text-emerald-300' },
  shield: { label: '🛡', cls: 'text-cyan-300' },
  freeze: { label: '❄', cls: 'text-cyan-200' },
  sleep: { label: '💤', cls: 'text-violet-300' },
  silence: { label: '🤐', cls: 'text-slate-300' },
  confuse: { label: '❓', cls: 'text-fuchsia-300' },
};

const StatusBadges = ({ statuses }: { statuses: StatusEffect[] }) => {
  if (statuses.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1">
      {statuses.map((s, i) => {
        const meta = STATUS_META[s.kind];
        return (
          <span key={`${s.kind}-${i}`} className={`rounded bg-black/40 px-1.5 py-0.5 text-xs font-bold ${meta.cls}`} title={s.sourceName ?? s.kind}>
            {meta.label}{s.turns > 1 ? ` ${s.turns}` : ''}
          </span>
        );
      })}
    </div>
  );
};

const MemberCard = ({ m, front, big }: { m: BattleMember; front: boolean; big: boolean }) => {
  const soulReady = m.soul >= SOUL_MAX && !m.fainted;
  return (
    <div
      className={`rounded-xl border px-3 py-2.5 ${big ? 'min-w-[11rem]' : 'min-w-[10rem]'} ${
        m.fainted
          ? 'border-slate-800 bg-slate-950/70 opacity-50'
          : front
            ? 'border-cyan-500/70 bg-slate-900/90 shadow-lg'
            : 'border-slate-700 bg-slate-900/70'
      }`}
    >
      <div className="mb-2 flex items-center gap-2">
        <span className="h-4 w-4 shrink-0 rounded-full ring-2 ring-white/25" style={{ backgroundColor: m.color }} />
        <span className="truncate text-base font-bold text-slate-50">{m.name}</span>
        <span className="ml-auto shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-xs font-bold text-slate-300">Lv{m.level}</span>
      </div>
      <Bar current={m.hp} max={m.maxHp} color={m.hp / m.maxHp < 0.3 ? 'bg-red-500' : 'bg-emerald-400'} label="HP" />
      <div className="mt-1.5">
        <Bar current={m.soul} max={SOUL_MAX} color={soulReady ? 'bg-yellow-300' : 'bg-amber-500/70'} label="Soul" />
      </div>
      <div className="mt-1 flex items-center justify-between text-xs font-semibold text-slate-400">
        <span>SP</span>
        <span className="tabular-nums text-violet-300">{m.sp}/{m.maxSp}</span>
      </div>
      {m.statuses.length > 0 && <div className="mt-1"><StatusBadges statuses={m.statuses} /></div>}
      {soulReady && <div className="mt-1 text-center text-xs font-black uppercase tracking-wider text-yellow-300">★ Soul Ready</div>}
      {m.fainted && <div className="mt-1 text-center text-xs font-black uppercase tracking-wider text-red-400">Fainted</div>}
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
    <div className={`flex items-center gap-3 rounded-lg border px-4 py-2.5 ${toneClass}`}>
      <span className="shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wide opacity-70">{label}</p>
        <p className="truncate text-base font-black">{value}</p>
      </div>
    </div>
  );
};

export const BattleOverlay = () => {
  const {
    isInEncounter, currentEnemyId, battlePhase, enemyHp, enemyMaxHp, enemyName, bossPhase, enemyStatuses,
    members, battleLog, rewardItemId, rewardSummary, visualEventId, visualEventType, lastDamageResult,
    attackEnemy, castSoultimate, castSkill, guard, consumeBattleItem, rotateWheel, analyze, run, endEncounter,
  } = useEncounterStore();
  const itemQty = useInventoryStore((s) => s.items);
  const [picker, setPicker] = useState<'none' | 'soul' | 'item' | 'skill'>('none');

  // Intro card — visible for 1.8s when a new enemy appears. Trigger detected in
  // render (guarded by introEnemy); the timer-only effect handles the auto-hide.
  const [showIntro, setShowIntro] = useState(false);
  const [introEnemy, setIntroEnemy] = useState<string | null>(null);
  if (currentEnemyId && currentEnemyId !== introEnemy) {
    setIntroEnemy(currentEnemyId);
    setShowIntro(true);
  }
  useEffect(() => {
    if (!showIntro) return;
    const t = setTimeout(() => setShowIntro(false), 1800);
    return () => clearTimeout(t);
  }, [showIntro]);

  // Soultimate cinematic — shown for 1.5s only on the Soultimate (not regular skills).
  const [soulCinematic, setSoulCinematic] = useState<{ yokaiName: string; skillName: string; yokaiColor: string } | null>(null);
  const [seenSoulEvent, setSeenSoulEvent] = useState(-1);
  if (visualEventType === 'PlayerSoultimate' && visualEventId !== seenSoulEvent) {
    setSeenSoulEvent(visualEventId);
    const front = members.filter((m) => !m.fainted).slice(0, 3);
    // The caster is the member whose soul was just drained (soul = 0 after cast).
    const caster = front.find((m) => m.soul === 0) ?? front[0];
    setSoulCinematic(caster ? { yokaiName: caster.name, skillName: 'Soultimate', yokaiColor: caster.color } : null);
  }
  useEffect(() => {
    if (!soulCinematic) return;
    const t = setTimeout(() => setSoulCinematic(null), 1500);
    return () => clearTimeout(t);
  }, [soulCinematic]);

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
  const lead = front[0] as BattleMember | undefined; // active caster for the Skills menu
  const soulReadyFront = front.filter((m) => m.soul >= SOUL_MAX && !m.fainted);
  const availableItems = BATTLE_ITEM_IDS.filter((id) => (itemQty[id] ?? 0) > 0);

  const choose = (fn: () => void) => () => { setPicker('none'); fn(); };

  return (
    <div className="pointer-events-none absolute inset-0 z-50 flex flex-col text-white">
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
      {/* ── TOP BAND: enemy panel (centred) + flee button (right), separate cells ── */}
      <div className="flex shrink-0 items-start gap-3 p-4">
        <div className="hidden flex-1 lg:block" />
        <header className="pointer-events-auto w-full max-w-3xl">
          <div className="rounded-2xl border border-red-700/60 bg-slate-950/80 p-5 shadow-2xl backdrop-blur-md">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="text-2xl font-black text-red-50">{enemyStats.displayName}</span>
              <span className="rounded-md border border-red-500/50 bg-red-950/50 px-2.5 py-1 text-sm font-bold uppercase tracking-wide text-red-300">{boss ? 'Boss Target' : 'Hostile Target'}</span>
            </div>
            <Bar current={enemyHp} max={enemyMaxHp} color="bg-red-500" label="HP" />
            {enemyStatuses.length > 0 && (
              <div className="mt-2"><StatusBadges statuses={enemyStatuses} /></div>
            )}
            {boss && bossPhase && (
              <div className="mt-3 rounded-lg border border-purple-500/40 bg-purple-950/60 px-3 py-1.5 text-sm font-semibold text-purple-200">{getBossPhaseLabel(bossPhase)}</div>
            )}
            <p className="mt-3 text-center text-3xl font-black tracking-wide text-yellow-300">{turnLabel}</p>
          </div>
        </header>
        <div className="flex flex-1 justify-end">
          <button
            onClick={handleReturnToOverworld}
            title="Leave the battle and return to the overworld"
            className="pointer-events-auto flex shrink-0 items-center gap-2 rounded-xl border border-slate-500 bg-slate-900/90 px-4 py-2.5 text-sm font-bold text-slate-100 shadow-xl backdrop-blur hover:bg-slate-800"
          >
            <X className="h-5 w-5" /> {isOver ? 'Leave' : 'Flee Battle'}
          </button>
        </div>
      </div>

      {/* ── MIDDLE BAND: party cards on the left; battlers stay visible in the gap ── */}
      <div className="flex min-h-0 flex-1 items-start px-4">
        {!isOver && (
          <div className="pointer-events-auto flex max-h-full flex-col items-start gap-3 overflow-y-auto pr-1">
            <div className="flex flex-col gap-2.5">
              {front.map((m) => <MemberCard key={m.instanceId} m={m} front big />)}
            </div>
            {reserve.length > 0 && (
              <>
                <div className="text-xs font-bold uppercase tracking-[0.3em] text-slate-400">Reserve</div>
                <div className="flex flex-wrap gap-2.5">
                  {reserve.map((m) => <MemberCard key={m.instanceId} m={m} front={false} big={false} />)}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* ── BOTTOM BAND: log + command deck ── */}
      <section className="pointer-events-auto grid shrink-0 gap-4 p-4 lg:grid-cols-[1fr_36rem]">
        {/* Log — translucent so the battle scene stays visible */}
        <div className="rounded-2xl border border-slate-700/80 bg-slate-950/60 p-4 shadow-2xl backdrop-blur-md">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <h2 className="text-base font-black uppercase tracking-[0.22em] text-slate-100">Battle Log</h2>
            <div className="flex gap-2 text-sm font-semibold">
              <span className="rounded-md border border-red-500/40 bg-red-950/40 px-2.5 py-1 text-red-200">ATK {enemyStats.attack}</span>
              <span className="rounded-md border border-blue-500/40 bg-blue-950/40 px-2.5 py-1 text-blue-200">DEF {enemyStats.defense}</span>
            </div>
          </div>
          <div className="min-h-[5rem] rounded-lg border border-slate-800 bg-black/40 p-3">
            {battleLog.slice(-3).map((line, i, arr) => (
              <p key={`${line}-${i}`} className={`text-lg leading-7 ${i === arr.length - 1 ? 'font-medium text-white' : 'text-slate-500'}`}>{line}</p>
            ))}
          </div>
        </div>

        {/* Command deck */}
        <div className="rounded-2xl border border-cyan-700/50 bg-slate-950/78 p-4 shadow-2xl backdrop-blur-md">
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-black uppercase tracking-[0.22em] text-cyan-200">Command Deck</h2>
              {front[0] && (
                <span className="flex items-center gap-1.5 rounded-full border border-yellow-500/40 bg-yellow-950/40 px-2.5 py-1 text-sm font-bold text-yellow-300">
                  <span className="inline-block h-2 w-2 rounded-full bg-yellow-400" />
                  {front[0].name}
                </span>
              )}
            </div>
            {picker !== 'none' && (
              <button onClick={() => setPicker('none')} className="text-sm font-semibold text-slate-400 hover:text-white">Cancel</button>
            )}
          </div>

          {isPlayerTurn && picker === 'none' && (
            <div className="grid grid-cols-3 gap-3">
              <ActionButton label="Attack" icon={<Swords className="h-7 w-7" />} onClick={attackEnemy} />
              <ActionButton label="Skills" sub={lead ? `${lead.learnedSkillIds.length}` : '0'} icon={<Zap className="h-7 w-7" />} onClick={() => setPicker('skill')} disabled={!lead || lead.learnedSkillIds.length === 0} />
              <ActionButton label="Soultimate" sub={`${soulReadyFront.length} ready`} icon={<Sparkles className="h-7 w-7" />} onClick={() => setPicker('soul')} disabled={soulReadyFront.length === 0} />
              <ActionButton label="Guard" icon={<Shield className="h-7 w-7" />} onClick={guard} />
              <ActionButton label="Item" sub={`${availableItems.length} kinds`} icon={<HeartPulse className="h-7 w-7" />} onClick={() => setPicker('item')} disabled={availableItems.length === 0} />
              <ActionButton label="Rotate" sub="free" icon={<RotateCw className="h-7 w-7" />} onClick={rotateWheel} disabled={members.length <= 1} />
              <ActionButton label="Analyze" sub="free" icon={<Search className="h-7 w-7" />} onClick={analyze} />
              <ActionButton label="Run" icon={<Wind className="h-7 w-7" />} onClick={run} />
            </div>
          )}

          {isPlayerTurn && picker === 'soul' && (
            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-slate-300">Choose a yokai to unleash its Soultimate:</p>
              {soulReadyFront.map((m) => (
                <button key={m.instanceId} onClick={choose(() => castSoultimate(m.instanceId))} className="flex w-full items-center gap-3 rounded-lg border border-yellow-600/50 bg-yellow-950/20 px-4 py-3 text-left hover:bg-yellow-900/30">
                  <span className="h-4 w-4 rounded-full" style={{ backgroundColor: m.color }} />
                  <span className="text-base font-bold text-yellow-100">{m.name}</span>
                  <Sparkles className="ml-auto h-5 w-5 text-yellow-300" />
                </button>
              ))}
            </div>
          )}

          {isPlayerTurn && picker === 'skill' && lead && (
            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-slate-300">{lead.name}'s skills — SP {lead.sp}/{lead.maxSp}:</p>
              {lead.learnedSkillIds.length === 0 && (
                <p className="text-sm text-slate-500">No battle skills learned yet.</p>
              )}
              {lead.learnedSkillIds.map((id) => {
                const sk = getYokaiSkill(id);
                if (!sk) return null;
                const cd = lead.cooldowns[id] ?? 0;
                const unaffordable = lead.sp < sk.cost;
                const disabled = cd > 0 || unaffordable;
                return (
                  <button
                    key={id}
                    disabled={disabled}
                    onClick={choose(() => castSkill(lead.instanceId, id))}
                    className="flex w-full items-center gap-3 rounded-lg border border-violet-600/50 bg-violet-950/20 px-4 py-3 text-left hover:bg-violet-900/30 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Zap className="h-5 w-5 shrink-0 text-violet-300" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-bold text-violet-100">{sk.name}</span>
                      <span className="block truncate text-xs text-slate-400">{sk.description}</span>
                    </span>
                    <span className="shrink-0 text-right text-xs font-semibold">
                      <span className={unaffordable ? 'text-red-400' : 'text-violet-300'}>SP {sk.cost}</span>
                      {cd > 0 && <span className="block text-amber-400">CD {cd}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {isPlayerTurn && picker === 'item' && (
            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-slate-300">Use a recovery item on your weakest front yokai:</p>
              {availableItems.map((id) => {
                const item = SEED_ITEMS.find((i) => i.id === id);
                return (
                  <button key={id} onClick={choose(() => consumeBattleItem(id))} className="flex w-full items-center gap-3 rounded-lg border border-emerald-600/50 bg-emerald-950/20 px-4 py-3 text-left hover:bg-emerald-900/30">
                    <HeartPulse className="h-5 w-5 text-emerald-300" />
                    <span className="text-base font-bold text-emerald-100">{item?.name ?? id}</span>
                    <span className="ml-auto text-sm text-slate-400">×{itemQty[id]}</span>
                  </button>
                );
              })}
            </div>
          )}

          {(battlePhase === 'Resolving' || battlePhase === 'EnemyTurn') && (
            <div className="flex min-h-[8.5rem] items-center justify-center rounded-xl border border-cyan-700/40 bg-cyan-950/30 text-center">
              <p className="text-2xl font-black text-cyan-200">{battlePhase === 'EnemyTurn' ? `${enemyName} strikes...` : 'Resolving...'}</p>
            </div>
          )}

          {isOver && (
            <div className="flex min-h-[8.5rem] flex-col gap-3">
              <h3 className={`text-center text-4xl font-black ${battlePhase === 'Victory' ? 'text-yellow-300' : battlePhase === 'Fled' ? 'text-gray-300' : 'text-red-400'}`}>
                {battlePhase === 'Victory' ? 'Victory!' : battlePhase === 'Fled' ? 'Escaped safely.' : 'Defeat...'}
              </h3>

              {battlePhase === 'Victory' && rewardSummary?.befriended && (
                <div className="rounded-lg border-2 border-emerald-400 bg-emerald-950/40 px-4 py-3 text-center">
                  <p className="text-xl font-black text-emerald-200">🎉 {rewardSummary.befriendedName} befriended you!</p>
                  <p className="text-sm text-emerald-300/80">Added to your collection — organise it with [G] / [V].</p>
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

              {battlePhase === 'Victory' && rewardSummary?.levelUps && rewardSummary.levelUps.length > 0 && (
                <div className="animate-in fade-in zoom-in-95 rounded-md border border-amber-500/60 bg-amber-950/30 px-3 py-2 shadow-lg">
                  <p className="mb-1.5 flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-300">
                    <TrendingUp className="h-4 w-4" /> Level Up!
                  </p>
                  <div className="space-y-1">
                    {rewardSummary.levelUps.map((lu, i) => (
                      <div key={i} className="text-sm leading-snug">
                        <span className="font-bold text-amber-100">{lu.name}</span>
                        <span className="font-semibold text-amber-300/90"> Lv{lu.fromLevel} → Lv{lu.toLevel}</span>
                        {lu.learnedSkillNames.length > 0 && (
                          <span className="text-emerald-300"> · learned {lu.learnedSkillNames.join(', ')}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {battlePhase === 'Victory' && !rewardSummary && rewardItemId && (
                <p className="text-center text-base text-yellow-300">Obtained: {rewardItem?.name ?? rewardItemId}</p>
              )}

              {battlePhase === 'Defeat' && (
                <div className="space-y-1.5 text-center">
                  <p className="text-base text-slate-300">Your team was knocked out. They recovered just enough to keep going.</p>
                  {members.every((m) => m.hp <= 1) && !availableItems.length && (
                    <p className="text-sm text-amber-400">Tip: find a rest spot or use items to fully recover.</p>
                  )}
                </div>
              )}

              <button onClick={handleReturnToOverworld} className="mt-1 rounded-xl bg-cyan-700 px-8 py-3 text-base font-bold text-white shadow-lg transition-colors hover:bg-cyan-600">
                Return to Overworld
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
