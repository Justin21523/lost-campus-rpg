import { CheckCircle2, Lightbulb, Shield } from 'lucide-react';
import type { ActiveWeakeningEffect, BossStrategyRecommendation } from '../types/boss';

interface BossPreparationPanelProps {
  progress: number;            // 0..1
  effects: ActiveWeakeningEffect[];
  recommendation: BossStrategyRecommendation;
}

// Phase 38 — preparation progress, active weakening effects, and how to prepare.
export const BossPreparationPanel = ({ progress, effects, recommendation }: BossPreparationPanelProps) => (
  <div className="space-y-3">
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-amber-300">
          <Shield className="h-3.5 w-3.5" /> Preparation
        </span>
        <span className="text-slate-400">{Math.round(progress * 100)}%</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
    </div>

    <div>
      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Active Weakening</div>
      {effects.length === 0 ? (
        <p className="text-[11px] text-slate-600">None yet — prepare before the fight.</p>
      ) : (
        <ul className="space-y-1">
          {effects.map((e) => (
            <li key={e.kind} className="flex items-center gap-1.5 text-[11px] text-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              {e.label}{e.kind !== 'blockSpecial' ? ` (${Math.round(e.magnitude * 100)}%)` : ''}
            </li>
          ))}
        </ul>
      )}
    </div>

    {recommendation.tips.length > 0 && (
      <div>
        <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">How to Prepare</div>
        <ul className="space-y-1">
          {recommendation.tips.map((tip, i) => (
            <li key={i} className="flex items-start gap-1.5 text-[11px] text-slate-300">
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
              {tip}
            </li>
          ))}
        </ul>
      </div>
    )}
  </div>
);
