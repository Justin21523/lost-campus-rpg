import { HelpCircle, Target } from 'lucide-react';
import type { BossProfile } from '../types/boss';

interface BossWeaknessListProps {
  profile: BossProfile;
  discoveredIds: string[];
}

// Phase 38 — lists a boss's weaknesses; undiscovered ones show only a hint.
export const BossWeaknessList = ({ profile, discoveredIds }: BossWeaknessListProps) => (
  <div className="space-y-1.5">
    {profile.weaknesses.map((w) => {
      const found = discoveredIds.includes(w.id);
      return (
        <div
          key={w.id}
          className={`rounded-lg border px-3 py-2 ${
            found ? 'border-amber-500/50 bg-amber-500/10' : 'border-slate-800 bg-slate-950/60'
          }`}
        >
          <div className="flex items-center gap-2">
            {found ? <Target className="h-3.5 w-3.5 text-amber-300" /> : <HelpCircle className="h-3.5 w-3.5 text-slate-500" />}
            <span className={`text-sm font-semibold ${found ? 'text-amber-200' : 'text-slate-400'}`}>
              {found ? w.name : '??? Unknown weakness'}
            </span>
            {found && <span className="ml-auto text-[10px] text-emerald-300">+{Math.round(w.damageBonusPct * 100)}% DMG</span>}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-400">{found ? w.description : w.hintText}</p>
        </div>
      );
    })}
    {profile.resistances.length > 0 && (
      <div className="mt-2 rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2 text-[11px] text-slate-400">
        <span className="font-semibold text-slate-300">Resistances: </span>
        {profile.resistances.map((r) => `${r.tag} −${Math.round(r.reductionPct * 100)}%`).join(', ')}
      </div>
    )}
  </div>
);
