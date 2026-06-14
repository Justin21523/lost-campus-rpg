import { useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import { useSpiritEvolutionStore } from '../stores/spiritEvolutionStore';
import { getSpiritDefinition } from '../data/spiritDefinitions';
import { playSfx } from '../game/audio/sfxEngine';

const TOAST_MS = 4000;

// Phase 98 — shows the front-most evolution event, auto-dismissing after a few seconds.
export const SpiritEvolutionToast = () => {
  const current = useSpiritEvolutionStore((s) => s.queue[0]);
  const dismiss = useSpiritEvolutionStore((s) => s.dismiss);

  useEffect(() => {
    if (!current) return;
    playSfx('evolve');
    const t = setTimeout(dismiss, TOAST_MS);
    return () => clearTimeout(t);
  }, [current, dismiss]);

  if (!current) return null;
  const nameOf = (id: string) => getSpiritDefinition(id)?.commonEnglishName || getSpiritDefinition(id)?.chineseNameTW || id;

  return (
    <div className="pointer-events-none absolute right-4 top-36 z-[70] flex flex-col items-end gap-2">
      <div className="pointer-events-auto w-72 rounded-xl border border-violet-500/60 bg-slate-950/95 p-3 shadow-2xl ring-1 ring-violet-400/30">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/15 ring-1 ring-violet-400/40">
            <Sparkles className="h-5 w-5 text-violet-300" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-black text-violet-200">Evolved!</div>
            <div className="truncate text-xs text-slate-300">{nameOf(current.fromSpiritId)} → <b className="text-violet-100">{nameOf(current.toSpiritId)}</b></div>
          </div>
        </div>
      </div>
    </div>
  );
};
