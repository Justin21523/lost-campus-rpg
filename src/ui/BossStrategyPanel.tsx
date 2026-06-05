import { useState } from 'react';
import { Lock, Skull, X } from 'lucide-react';
import { BOSS_PROFILES } from '../data/bossProfiles';
import { useBossStrategyStore } from '../stores/bossStrategyStore';
import { useQuestStore } from '../stores/questStore';
import { BossWeaknessList } from './BossWeaknessList';
import { BossPreparationPanel } from './BossPreparationPanel';

interface BossStrategyPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const dangerColor = (level: number) =>
  level >= 5 ? 'text-red-400' : level >= 4 ? 'text-orange-400' : level >= 3 ? 'text-amber-400' : 'text-yellow-300';

export const BossStrategyPanel = ({ isOpen, onClose }: BossStrategyPanelProps) => {
  // Subscribe to preparations so derived getters re-run when weakening changes.
  const preparations = useBossStrategyStore((s) => s.preparations);
  const quests = useQuestStore((s) => s.quests);

  const [selectedId, setSelectedId] = useState<string>(BOSS_PROFILES[0]?.id ?? '');

  if (!isOpen) return null;

  const profile = BOSS_PROFILES.find((b) => b.id === selectedId) ?? BOSS_PROFILES[0];
  const store = useBossStrategyStore.getState();
  const prereqMet = (questId?: string) => !questId || quests[questId]?.status === 'Completed';

  const discoveredIds = profile ? (preparations[profile.id]?.discoveredWeaknessIds ?? []) : [];
  const effects = profile ? store.getActiveEffects(profile.id) : [];
  const progress = profile ? store.getPreparationProgress(profile.id) : 0;
  const recommendation = profile ? store.getRecommendation(profile.id) : { roles: [], tips: [] };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
      <div className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-rose-800/50 bg-slate-950/95 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-rose-900/30 via-slate-900 to-slate-900 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/15 ring-1 ring-rose-400/40">
              <Skull className="h-6 w-6 text-rose-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-50">Boss Strategy</h2>
              <p className="text-xs text-slate-400">Scout, weaken, and prepare before the fight</p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close boss strategy" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X size={22} />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[240px_1fr]">
          {/* Left: boss list */}
          <div className="min-h-0 space-y-2 overflow-y-auto border-r border-slate-800 p-3">
            {BOSS_PROFILES.map((b) => {
              const locked = !prereqMet(b.prerequisiteQuestId);
              return (
                <button
                  key={b.id}
                  onClick={() => setSelectedId(b.id)}
                  className={`w-full rounded-xl border px-3 py-2.5 text-left ${
                    selectedId === b.id ? 'border-rose-400/70 bg-rose-500/10' : 'border-slate-800 bg-slate-900/60 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-bold text-slate-100">{b.name}</span>
                    {locked && <Lock className="ml-auto h-3 w-3 shrink-0 text-slate-500" />}
                  </div>
                  <div className={`mt-0.5 text-[10px] font-semibold uppercase tracking-wide ${dangerColor(b.dangerLevel)}`}>
                    Danger {b.dangerLevel}/5
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: details */}
          <div className="min-h-0 overflow-y-auto p-5">
            {!profile ? (
              <p className="text-slate-500">No boss profiles.</p>
            ) : (
              <div className="space-y-5">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-50">{profile.name}</h3>
                    <span className={`text-xs font-semibold ${dangerColor(profile.dangerLevel)}`}>
                      {'☠'.repeat(profile.dangerLevel)}
                    </span>
                    {!prereqMet(profile.prerequisiteQuestId) && (
                      <span className="ml-auto flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">
                        <Lock className="h-3 w-3" /> Complete the main quest to challenge
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{profile.description}</p>
                  <div className="mt-2 text-[11px] text-slate-400">
                    <span className="font-semibold text-slate-300">Recommended roles: </span>
                    {profile.recommendedRoles.join(', ')}
                  </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <section>
                    <div className="mb-2 text-xs font-bold uppercase tracking-wider text-rose-300">Weaknesses</div>
                    <BossWeaknessList profile={profile} discoveredIds={discoveredIds} />
                  </section>
                  <section>
                    <div className="mb-2 text-xs font-bold uppercase tracking-wider text-rose-300">Battle Plan</div>
                    <BossPreparationPanel progress={progress} effects={effects} recommendation={recommendation} />
                  </section>
                </div>

                <section>
                  <div className="mb-2 text-xs font-bold uppercase tracking-wider text-rose-300">Phases</div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {profile.phases.map((p) => (
                      <div key={p.phase} className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2">
                        <div className="text-xs font-semibold text-slate-200">P{p.phase} · {p.name}</div>
                        <div className="text-[10px] text-slate-500">≤ {Math.round(p.hpThresholdPercent * 100)}% HP</div>
                        <p className="mt-0.5 text-[10px] text-slate-400">{p.note}</p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
