import { useEffect, useState } from 'react';
import { useBattleStore } from '../../stores/battleStore';
import type { SpecialCutIn } from '../../stores/battleStore';

// Special-move cut-in — a punchy cosmetic overlay: speed-line backdrop, a portrait
// that bounces in, the move name with a gradient pop, a flash, and the dialogue
// line. Auto-dismisses after ~1.8s. Stub presentation (no real art yet).
const CUT_IN_MS = 1800;

export function BattleSpecialCutIn() {
  const cutIn = useBattleStore((s) => s.specialCutIn);
  const clear = useBattleStore((s) => s.clearSpecialCutIn);
  if (!cutIn) return null;
  return <CutInOverlay key={cutIn.key} cutIn={cutIn} onDone={clear} />;
}

function CutInOverlay({ cutIn, onDone }: { cutIn: SpecialCutIn; onDone: () => void }) {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setEntered(true));
    const timer = setTimeout(() => onDone(), CUT_IN_MS);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [onDone]);

  return (
    <div className="pointer-events-none absolute inset-0 z-[60] flex items-center justify-center overflow-hidden">
      {/* radial dark backdrop */}
      <div
        className={`absolute inset-0 transition-opacity duration-300 ${entered ? 'opacity-100' : 'opacity-0'}`}
        style={{ background: 'radial-gradient(circle at 50% 50%, rgba(10,8,30,0.4), rgba(0,0,0,0.85))' }}
      />

      {/* sliding speed lines */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${entered ? 'opacity-40' : 'opacity-0'}`}
        style={{
          background: 'repeating-linear-gradient(110deg, transparent 0 22px, rgba(255,255,255,0.10) 22px 24px)',
          transform: entered ? 'translateX(0)' : 'translateX(-60px)',
          transition: 'transform 600ms ease-out, opacity 500ms',
        }}
      />

      {/* twin diagonal energy bands */}
      <div className={`absolute inset-x-0 h-52 -rotate-6 bg-gradient-to-r from-fuchsia-600/80 via-purple-500/60 to-sky-500/80 shadow-[0_0_40px_rgba(168,85,247,0.6)] transition-all duration-500 ${entered ? 'scale-100 opacity-100' : 'scale-x-0 opacity-0'}`} />
      <div className={`absolute inset-x-0 h-1 translate-y-24 -rotate-6 bg-amber-200 transition-all duration-700 ${entered ? 'opacity-90' : 'opacity-0'}`} />

      {/* caster portrait + name bouncing in from the left */}
      <div className={`absolute left-0 flex items-center gap-4 px-10 transition-all duration-500 ${entered ? 'translate-x-0 opacity-100' : '-translate-x-1/2 opacity-0'}`}>
        <div
          className={`flex h-24 w-24 items-center justify-center rounded-full border-4 border-white/90 text-4xl font-black text-white shadow-[0_0_25px_rgba(255,255,255,0.5)] transition-transform duration-500 ${entered ? 'scale-100' : 'scale-50'}`}
          style={{ backgroundColor: cutIn.color }}
        >
          {cutIn.name.charAt(0).toUpperCase()}
        </div>
        <span className="text-3xl font-black text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">{cutIn.name}</span>
      </div>

      {/* move name + dialogue line */}
      <div className={`relative z-10 text-center transition-all duration-500 ${entered ? 'translate-x-0 scale-100 opacity-100' : 'translate-x-16 scale-90 opacity-0'}`}>
        <p
          className="text-5xl font-black uppercase tracking-widest text-transparent drop-shadow-[0_3px_8px_rgba(0,0,0,0.9)]"
          style={{ backgroundImage: 'linear-gradient(90deg,#fde68a,#fda4f5,#a5b4fc)', WebkitBackgroundClip: 'text', backgroundClip: 'text' }}
        >
          {cutIn.moveName}
        </p>
        {cutIn.line && <p className="mt-3 text-xl font-semibold italic text-amber-100 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">“{cutIn.line}”</p>}
      </div>

      {/* white flash */}
      <div className={`absolute inset-0 bg-white transition-opacity duration-700 ${entered ? 'opacity-0' : 'opacity-90'}`} />
    </div>
  );
}
