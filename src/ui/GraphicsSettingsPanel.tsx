import { useGraphicsSettingsStore } from '../stores/graphicsSettingsStore';
import { QUALITY_LEVELS, type QualityLevel } from '../game/render/renderSettings';

// Phase 105 (perf) — Graphics quality panel: pick a Low/Medium/High ceiling, toggle auto-adapt
// (lets the renderer drop quality under load and restore it when idle), and toggle the FPS meter.

const LABELS: Record<QualityLevel, string> = { low: 'Low', medium: 'Medium', high: 'High' };
const HINTS: Record<QualityLevel, string> = {
  low: 'DPR 1 · no shadows · few characters · sparse scenery. Most stable.',
  medium: 'DPR ≤1.5 · soft shadows · balanced character/scenery budget.',
  high: 'DPR ≤2 · crisp shadows · most characters/scenery. Closest to original.',
};

export const GraphicsSettingsPanel = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const quality = useGraphicsSettingsStore((s) => s.quality);
  const auto = useGraphicsSettingsStore((s) => s.auto);
  const showPerfHud = useGraphicsSettingsStore((s) => s.showPerfHud);
  const autoLevel = useGraphicsSettingsStore((s) => s.autoLevel);
  const setQuality = useGraphicsSettingsStore((s) => s.setQuality);
  const setAuto = useGraphicsSettingsStore((s) => s.setAuto);
  const togglePerfHud = useGraphicsSettingsStore((s) => s.togglePerfHud);

  if (!isOpen) return null;
  const effective = auto && autoLevel && QUALITY_LEVELS.indexOf(autoLevel) < QUALITY_LEVELS.indexOf(quality) ? autoLevel : quality;

  return (
    <div className="pointer-events-auto absolute right-3 top-16 z-[80] flex w-72 flex-col rounded-2xl border border-emerald-700/50 bg-slate-950/97 text-slate-200 shadow-2xl">
      <div className="flex items-center gap-2 border-b border-slate-800 px-3 py-2">
        <span className="flex-1 text-sm font-bold text-emerald-100">⚙ Graphics &amp; Performance</span>
        <button onClick={onClose} aria-label="Close" className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white">✕</button>
      </div>

      <div className="px-3 py-2">
        <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">Quality</p>
        <div className="flex gap-1.5">
          {QUALITY_LEVELS.map((q) => (
            <button
              key={q}
              onClick={() => setQuality(q)}
              className={`flex-1 rounded-md border px-2 py-1.5 text-xs font-semibold ${quality === q ? 'border-emerald-500 bg-emerald-600/30 text-emerald-100' : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:bg-slate-700'}`}
            >{LABELS[q]}</button>
          ))}
        </div>
        <p className="mt-1.5 text-[10px] leading-relaxed text-slate-500">{HINTS[quality]}</p>

        <label className="mt-3 flex items-center gap-2 text-[12px] text-slate-200">
          <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="accent-emerald-500" />
          Auto-adapt under load
        </label>
        <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">When FPS drops, temporarily lowers quality below your choice, then restores it when things calm down.</p>

        <label className="mt-3 flex items-center gap-2 text-[12px] text-slate-200">
          <input type="checkbox" checked={showPerfHud} onChange={togglePerfHud} className="accent-emerald-500" />
          Show FPS / draw-call meter
        </label>

        {auto && (
          <p className="mt-3 rounded bg-slate-900/70 px-2 py-1 text-center text-[11px] text-slate-300">
            In effect: <span className="font-bold text-emerald-200">{LABELS[effective]}</span>
            {effective !== quality && <span className="text-amber-300"> (auto-lowered)</span>}
          </p>
        )}
      </div>
    </div>
  );
};
