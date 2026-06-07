import { Zap } from 'lucide-react';
import type { BattleParticipant } from '../../types/battle';
import type { StatusEffect } from '../../types/encounter';
import { STATUS_META } from './battleStatusMeta';
import { elementIcon, elementLabel } from '../../data/elementAffinity';

// Phase 69 — one participant's status card (HP, special gauge for players, status
// badges, active/guarding/defeated states). Reused by the party strip and the
// ally target selector.

export function StatusBadges({ list }: { list: StatusEffect[] }) {
  if (list.length === 0) return null;
  return (
    <div className="mt-0.5 flex flex-wrap gap-0.5">
      {list.map((s, i) => (
        <span key={`${s.kind}-${i}`} className={`rounded px-1 py-0.5 text-[0.6rem] font-semibold ${STATUS_META[s.kind].cls}`}>
          {STATUS_META[s.kind].label}{s.turns}
        </span>
      ))}
    </div>
  );
}

export function MiniBar({ value, max, className }: { value: number; max: number; className: string }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-black/50">
      <div className={`h-full rounded-full transition-all duration-300 ${className}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export type StatusCardHighlight = 'none' | 'active' | 'allyTarget';

export function BattleParticipantStatusCard({
  participant: p,
  highlight = 'none',
  onClick,
}: {
  participant: BattleParticipant;
  highlight?: StatusCardHighlight;
  onClick?: () => void;
}) {
  const showSp = p.side === 'player';
  const ready = p.specialGauge >= p.maxSpecialGauge;
  const border =
    highlight === 'allyTarget'
      ? 'animate-pulse border-emerald-300 bg-emerald-500/15'
      : highlight === 'active'
        ? 'border-amber-300 bg-amber-400/10'
        : 'border-white/15 bg-slate-900/75';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={`w-40 rounded-lg border-2 p-2 text-left transition ${border} ${p.isAlive ? '' : 'opacity-40 grayscale'} ${onClick ? 'cursor-pointer' : 'cursor-default'}`}
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1 text-sm font-bold">
          <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: p.color }} />
          <span title={elementLabel(p.tribe)}>{elementIcon(p.tribe)}</span>
          {p.displayName}
        </span>
        <span className="text-[0.65rem] text-slate-300">Lv.{p.level}</span>
      </div>

      <div className="mt-1 flex justify-between text-[0.65rem] text-slate-200">
        <span>HP</span><span>{p.currentHp}/{p.maxHp}</span>
      </div>
      <MiniBar value={p.currentHp} max={p.maxHp} className="bg-gradient-to-r from-emerald-400 to-green-500" />

      {showSp && (
        <div className={`mt-1.5 rounded-md p-1 ${ready ? 'animate-pulse bg-fuchsia-500/20 ring-1 ring-fuchsia-300/60' : ''}`}>
          <div className="flex items-center justify-between text-[0.65rem] font-semibold">
            <span className="flex items-center gap-0.5 text-fuchsia-200"><Zap className="h-3 w-3" />ULT</span>
            <span className={ready ? 'font-black text-fuchsia-200' : 'text-slate-300'}>
              {ready ? '✦ READY' : `${p.specialGauge}/${p.maxSpecialGauge}`}
            </span>
          </div>
          <div className="mt-0.5 h-3 w-full overflow-hidden rounded-full bg-black/60">
            <div
              className={`h-full rounded-full transition-all duration-300 ${ready ? 'bg-gradient-to-r from-amber-300 via-fuchsia-400 to-purple-500 shadow-[0_0_8px_rgba(232,121,249,0.9)]' : 'bg-gradient-to-r from-sky-500 to-indigo-500'}`}
              style={{ width: `${Math.min(100, (p.specialGauge / p.maxSpecialGauge) * 100)}%` }}
            />
          </div>
        </div>
      )}

      <StatusBadges list={p.statusEffects} />
      {p.isDefending && (
        <span className="mt-0.5 inline-block rounded bg-sky-500/30 px-1 text-[0.6rem] font-semibold text-sky-100">Guarding</span>
      )}
    </button>
  );
}
