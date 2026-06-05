import type { DispatchTaskType } from '../types/dispatch';

// Phase 37 — shared badge styling for dispatch task types (kept out of the
// component files so fast-refresh only sees component exports there).
export const TYPE_BADGE: Record<DispatchTaskType, { label: string; cls: string }> = {
  exploration: { label: 'Explore', cls: 'bg-lime-500/15 text-lime-300' },
  combat: { label: 'Combat', cls: 'bg-red-500/15 text-red-300' },
  collection: { label: 'Collect', cls: 'bg-sky-500/15 text-sky-300' },
  investigation: { label: 'Investigate', cls: 'bg-violet-500/15 text-violet-300' },
  support: { label: 'Support', cls: 'bg-emerald-500/15 text-emerald-300' },
  bossPrep: { label: 'Boss Prep', cls: 'bg-rose-500/15 text-rose-300' },
};
