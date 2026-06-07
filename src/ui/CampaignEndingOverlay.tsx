import { useEffect } from 'react';
import { useCampaignStore } from '../stores/campaignStore';
import { useProgressionStore } from '../stores/progressionStore';
import { useYokaiRosterStore } from '../stores/yokaiRosterStore';
import { useQuestStore } from '../stores/questStore';
import { MAIN_CAMPAIGN } from '../data/campaignSpine';
import { playSfx } from '../game/audio/sfxEngine';

// Phase 101 — full-screen win celebration shown once the final chapter completes. The
// dismiss flag persists in the save so it only appears once.

export const CampaignEndingOverlay = () => {
  const completed = useCampaignStore((s) => s.completed);
  const dismissed = useCampaignStore((s) => s.endingDismissed);
  const dismissEnding = useCampaignStore((s) => s.dismissEnding);
  const level = useProgressionStore((s) => s.level);
  const recruited = useYokaiRosterStore((s) => s.instances.length);
  const completedQuests = useQuestStore((s) => Object.values(s.quests).filter((q) => q.status === 'Completed').length);

  const show = completed && !dismissed;
  useEffect(() => { if (show) playSfx('victory'); }, [show]);

  if (!show) return null;

  return (
    <div className="pointer-events-auto absolute inset-0 z-[95] flex items-center justify-center bg-black/80 px-4">
      <div className="w-full max-w-lg rounded-2xl border-2 border-amber-300/50 bg-slate-900 p-8 text-center text-white shadow-2xl">
        <div className="text-4xl font-black text-amber-200">{MAIN_CAMPAIGN.endingTitle}</div>
        <p className="mx-auto mt-4 max-w-md whitespace-pre-line text-sm leading-relaxed text-slate-200">{MAIN_CAMPAIGN.endingText}</p>
        <div className="mt-6 flex justify-center gap-6 text-sm">
          <div><div className="text-2xl font-black text-amber-300">Lv {level}</div><div className="text-[11px] text-slate-400">Researcher Level</div></div>
          <div><div className="text-2xl font-black text-emerald-300">{recruited}</div><div className="text-[11px] text-slate-400">Yokai Recruited</div></div>
          <div><div className="text-2xl font-black text-sky-300">{completedQuests}</div><div className="text-[11px] text-slate-400">Quests Done</div></div>
        </div>
        <button
          onClick={dismissEnding}
          className="mt-7 rounded-xl bg-amber-500 px-6 py-2 text-sm font-bold text-slate-900 shadow-lg transition hover:bg-amber-400"
        >
          Keep Adventuring
        </button>
      </div>
    </div>
  );
};
