import { useEffect, useState } from 'react';
import { useBattleDirectorStore } from '../../stores/battleDirectorStore';
import type { DirectorDialogue } from '../../stores/battleDirectorStore';

// Phase 75 — shows the current LLM (or fallback) battle dialogue. Display only.
const SHOW_MS = 4500;

export function BattleDialogueOverlay() {
  const dialogue = useBattleDirectorStore((s) => s.currentDialogue);
  const setDialogue = useBattleDirectorStore((s) => s.setDialogue);
  if (!dialogue) return null;
  return <DialoguePanel key={dialogue.key} dialogue={dialogue} onDone={() => setDialogue(null)} />;
}

function DialoguePanel({ dialogue, onDone }: { dialogue: DirectorDialogue; onDone: () => void }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    const timer = setTimeout(onDone, SHOW_MS);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [onDone]);

  const isLlm = dialogue.modelName !== 'fallback';

  return (
    <div className="pointer-events-none absolute left-1/2 top-[16%] z-[55] w-full max-w-xl -translate-x-1/2 px-4">
      <div
        className={`rounded-2xl border-2 border-indigo-300/40 bg-slate-900/90 p-4 shadow-2xl ring-1 ring-white/10 transition-all duration-300 ${shown ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0'}`}
      >
        <div className="mb-2 flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500 text-lg font-black text-white">
            {dialogue.speaker.charAt(0).toUpperCase()}
          </span>
          <span className="text-base font-black text-indigo-100">{dialogue.speaker}</span>
          <span className={`ml-auto rounded px-1.5 py-0.5 text-[0.6rem] font-bold ${isLlm ? 'bg-emerald-500/30 text-emerald-100' : 'bg-slate-600/50 text-slate-200'}`}>
            {isLlm ? `AI · ${dialogue.modelName}` : 'fallback'}
          </span>
        </div>
        <div className="space-y-1">
          {dialogue.lines.map((line, i) => (
            <p key={i} className="text-sm font-semibold leading-snug text-slate-100">“{line}”</p>
          ))}
        </div>
      </div>
    </div>
  );
}
