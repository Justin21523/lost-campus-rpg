import { useCampaignStore, isCampaignGoalMet } from '../stores/campaignStore';
import { useQuestStore } from '../stores/questStore';
import { useEncounterStore } from '../stores/encounterStore';
import { useWorldStore } from '../stores/worldStore';
import { useProgressionStore } from '../stores/progressionStore';
import { useYokaiRosterStore } from '../stores/yokaiRosterStore';
import { useFlagStore } from '../stores/flagStore';
import { MAIN_CAMPAIGN } from '../data/campaignSpine';

// Phase 101 — the main-story objective banner (top-left, above the quest tracker). Shows
// the current chapter + its goals with ✓/○. Hidden once the game is won.

export const CampaignObjectiveHUD = () => {
  const idx = useCampaignStore((s) => s.currentChapterIndex);
  const completed = useCampaignStore((s) => s.completed);
  // Subscribe to every progress signal so the ✓/○ updates live (isCampaignGoalMet reads
  // getState(), so we just need a re-render trigger when any of these change).
  useQuestStore((s) => s.quests);
  useEncounterStore((s) => s.defeatedEnemyIds);
  useWorldStore((s) => s.discoveredAreaIds);
  useProgressionStore((s) => s.level);
  useYokaiRosterStore((s) => s.instances);
  useFlagStore((s) => s.flags);

  if (completed) return null;
  const chapter = MAIN_CAMPAIGN.chapters[idx];
  if (!chapter) return null;

  return (
    <div className="pointer-events-none absolute left-4 top-4 z-30 w-72 rounded-xl border border-amber-500/40 bg-slate-950/85 p-3 shadow-xl ring-1 ring-amber-400/20 backdrop-blur-sm">
      <div className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-400">Main Objective</div>
      <div className="text-sm font-black text-amber-100">{chapter.title}</div>
      <p className="mt-0.5 mb-1.5 text-[11px] leading-snug text-slate-300">{chapter.description}</p>
      <ul className="space-y-0.5">
        {chapter.goals.map((g, i) => {
          const done = isCampaignGoalMet(g);
          return (
            <li key={i} className="flex items-start gap-1.5 text-[11px]">
              <span className={done ? 'text-emerald-400' : 'text-slate-500'}>{done ? '✓' : '○'}</span>
              <span className={done ? 'text-slate-500 line-through' : 'text-slate-200'}>
                {chapter.goalLabels?.[i] ?? g.type}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
