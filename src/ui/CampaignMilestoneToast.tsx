import { useEffect } from 'react';
import { useCampaignStore } from '../stores/campaignStore';
import { playSfx } from '../game/audio/sfxEngine';

// Phase 101 — transient banner when a main-story chapter completes.
export const CampaignMilestoneToast = () => {
  const title = useCampaignStore((s) => s.justCompletedChapterTitle);
  const clear = useCampaignStore((s) => s.clearMilestone);

  useEffect(() => {
    if (!title) return;
    playSfx('milestone');
    const t = setTimeout(clear, 3800);
    return () => clearTimeout(t);
  }, [title, clear]);

  if (!title) return null;
  return (
    <div className="pointer-events-none absolute left-1/2 top-16 z-[85] -translate-x-1/2 rounded-xl border border-amber-300/50 bg-slate-950/95 px-5 py-2 text-center shadow-2xl">
      <div className="text-[10px] font-bold uppercase tracking-widest text-amber-400">Chapter Complete</div>
      <div className="text-sm font-black text-amber-100">{title} ✓</div>
    </div>
  );
};
