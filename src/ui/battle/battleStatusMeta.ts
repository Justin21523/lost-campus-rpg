import type { StatusKind } from '../../types/encounter';

// Phase 69 — status-effect chip styling (kept out of the component file so
// react-refresh's only-export-components rule stays happy).
export const STATUS_META: Record<StatusKind, { label: string; cls: string }> = {
  burn: { label: '🔥', cls: 'bg-orange-500/30 text-orange-100' },
  poison: { label: '🧪', cls: 'bg-lime-500/30 text-lime-100' },
  defenseDown: { label: 'DEF▼', cls: 'bg-rose-500/30 text-rose-100' },
  stun: { label: '💫', cls: 'bg-yellow-500/30 text-yellow-100' },
  attackUp: { label: 'ATK▲', cls: 'bg-amber-500/30 text-amber-100' },
  defenseUp: { label: 'DEF▲', cls: 'bg-sky-500/30 text-sky-100' },
  regen: { label: '✚', cls: 'bg-emerald-500/30 text-emerald-100' },
  shield: { label: '🛡', cls: 'bg-cyan-500/30 text-cyan-100' },
  freeze: { label: '❄', cls: 'bg-cyan-400/30 text-cyan-50' },
  sleep: { label: '💤', cls: 'bg-violet-500/30 text-violet-100' },
  silence: { label: '🤐', cls: 'bg-slate-500/30 text-slate-100' },
  confuse: { label: '❓', cls: 'bg-fuchsia-500/30 text-fuchsia-100' },
};
