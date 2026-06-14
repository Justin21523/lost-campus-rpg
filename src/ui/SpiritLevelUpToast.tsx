import { useEffect } from 'react';
import { ArrowUp, Sparkles } from 'lucide-react';
import { useSpiritLevelUpStore } from '../stores/spiritLevelUpStore';
import { useSpiritRosterStore } from '../stores/spiritRosterStore';
import { getSpiritDefinition } from '../data/spiritDefinitions';
import { getSpiritSkill } from '../data/spiritSkills';
import { playSfx } from '../game/audio/sfxEngine';

const TOAST_MS = 3500;

// Phase 36 — shows the front-most level-up event, auto-dismissing after a few seconds.
export const SpiritLevelUpToast = () => {
  const current = useSpiritLevelUpStore((s) => s.queue[0]);
  const dismiss = useSpiritLevelUpStore((s) => s.dismiss);
  const getInstance = useSpiritRosterStore((s) => s.getInstance);

  useEffect(() => {
    if (!current) return;
    playSfx('levelup');
    const t = setTimeout(dismiss, TOAST_MS);
    return () => clearTimeout(t);
    // Re-arm whenever the displayed event changes.
  }, [current, dismiss]);

  if (!current) return null;

  const inst = getInstance(current.instanceId);
  const name = inst?.nickname ?? getSpiritDefinition(current.spiritId)?.commonEnglishName ?? current.spiritId;
  const learned = current.newlyLearnedSkillIds
    .map((id) => getSpiritSkill(id)?.name ?? id)
    .filter(Boolean);

  return (
    <div className="pointer-events-none absolute right-4 top-20 z-[70] flex flex-col items-end gap-2">
      <div
        key={`${current.instanceId}-${current.toLevel}`}
        className="pointer-events-auto w-72 rounded-xl border border-amber-500/60 bg-slate-950/95 p-3 shadow-2xl ring-1 ring-amber-400/30"
      >
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500/15 ring-1 ring-amber-400/40">
            <ArrowUp className="h-5 w-5 text-amber-300" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-bold text-slate-50">{name}</div>
            <div className="text-xs text-amber-300">
              Level Up! Lv {current.fromLevel} → <span className="font-bold">Lv {current.toLevel}</span>
              {current.isMaxLevel && <span className="ml-1 text-[10px] text-amber-400/80">(MAX)</span>}
            </div>
          </div>
        </div>
        {learned.length > 0 && (
          <div className="mt-2 flex items-start gap-1.5 rounded-lg bg-violet-500/10 px-2 py-1.5 text-xs text-violet-200">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-300" />
            <span>Learned: {learned.join(', ')}</span>
          </div>
        )}
      </div>
    </div>
  );
};
