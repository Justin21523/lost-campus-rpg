import { useEffect } from 'react';
import { useRecruitmentStore } from '../stores/recruitmentStore';
import type { RecruitmentResult } from '../types/yokaiSocial';
import { playSfx } from '../game/audio/sfxEngine';

const STYLE: Record<RecruitmentResult, { ring: string; bg: string; icon: string }> = {
  success: { ring: 'border-emerald-400', bg: 'from-emerald-500/25 to-emerald-500/10', icon: '🎉' },
  alreadyRecruited: { ring: 'border-sky-400', bg: 'from-sky-500/25 to-sky-500/10', icon: '✅' },
  requirementNotMet: { ring: 'border-amber-400', bg: 'from-amber-500/25 to-amber-500/10', icon: '🔒' },
  failed: { ring: 'border-red-400', bg: 'from-red-500/25 to-red-500/10', icon: '❌' },
};

export const RecruitmentResultToast = () => {
  const result = useRecruitmentStore((s) => s.lastResult);
  const dismiss = useRecruitmentStore((s) => s.dismissResult);

  useEffect(() => {
    if (!result) return;
    if (result.result === 'success') playSfx('recruit');
    const timer = setTimeout(dismiss, 4500);
    return () => clearTimeout(timer);
  }, [result, dismiss]);

  if (!result) return null;
  const style = STYLE[result.result];

  return (
    <div className="absolute top-28 left-1/2 z-[75] -translate-x-1/2 pointer-events-none w-[min(90vw,26rem)]">
      <div className={`rounded-xl border-2 bg-gradient-to-b ${style.ring} ${style.bg} px-5 py-3 text-slate-50 shadow-2xl backdrop-blur-sm`}>
        <div className="flex items-start gap-3">
          <span className="text-2xl leading-none">{style.icon}</span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-widest opacity-70">Recruitment</p>
            <p className="text-sm font-bold leading-tight">{result.message}</p>
            {result.unmet && result.unmet.length > 0 && (
              <ul className="mt-1 text-xs opacity-90">
                {result.unmet.slice(0, 4).map((u, i) => (
                  <li key={i}>• {u}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
