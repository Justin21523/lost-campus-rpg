import { useBattleDirectorStore } from '../../stores/battleDirectorStore';
import type { DirectorFrequency, DirectorTone } from '../../stores/battleDirectorStore';

// Phase 76 — in-battle settings for the LLM Battle Director. Edits the director
// store only (display/flavour + whether validated events apply system effects).
// It never touches combat resolution — turning everything off yields a pure,
// deterministic battle.

const TONES: { value: DirectorTone; label: string }[] = [
  { value: 'heroic', label: 'Heroic' },
  { value: 'dramatic', label: 'Dramatic' },
  { value: 'comedic', label: 'Comedic' },
  { value: 'tense', label: 'Tense' },
];

const FREQS: { value: DirectorFrequency; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'normal', label: 'Mid' },
  { value: 'high', label: 'High' },
];

function Toggle({ label, hint, on, onToggle }: { label: string; hint: string; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center justify-between gap-3 rounded-lg border border-white/10 bg-slate-800/60 px-3 py-2 text-left hover:border-white/25"
    >
      <span>
        <span className="block text-sm font-semibold text-slate-100">{label}</span>
        <span className="block text-[0.65rem] text-slate-400">{hint}</span>
      </span>
      <span
        className={`relative h-5 w-9 shrink-0 rounded-full transition ${on ? 'bg-emerald-500' : 'bg-slate-600'}`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${on ? 'left-[18px]' : 'left-0.5'}`}
        />
      </span>
    </button>
  );
}

function SegRow<T extends string>({
  label,
  options,
  value,
  onPick,
  disabled,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onPick: (v: T) => void;
  disabled?: boolean;
}) {
  return (
    <div className={`rounded-lg border border-white/10 bg-slate-800/60 px-3 py-2 ${disabled ? 'opacity-40' : ''}`}>
      <span className="mb-1 block text-sm font-semibold text-slate-100">{label}</span>
      <div className="flex gap-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            disabled={disabled}
            onClick={() => onPick(o.value)}
            className={`flex-1 rounded-md px-2 py-1 text-xs font-bold transition ${
              value === o.value
                ? 'bg-indigo-500 text-white'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600 disabled:hover:bg-slate-700'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function BattleSettingsPanel({ onClose }: { onClose: () => void }) {
  const active = useBattleDirectorStore((s) => s.active);
  const enabled = useBattleDirectorStore((s) => s.enabled);
  const tone = useBattleDirectorStore((s) => s.tone);
  const frequency = useBattleDirectorStore((s) => s.frequency);
  const allowEvents = useBattleDirectorStore((s) => s.allowEvents);
  const setActive = useBattleDirectorStore((s) => s.setActive);
  const setEnabled = useBattleDirectorStore((s) => s.setEnabled);
  const setTone = useBattleDirectorStore((s) => s.setTone);
  const setFrequency = useBattleDirectorStore((s) => s.setFrequency);
  const setAllowEvents = useBattleDirectorStore((s) => s.setAllowEvents);

  return (
    <div className="pointer-events-auto absolute inset-0 z-[60] flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-sm rounded-2xl border-2 border-indigo-300/40 bg-slate-900 p-5 shadow-2xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-black text-indigo-100">⚙ Battle Director Settings</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-700 px-3 py-1 text-sm font-bold text-white hover:bg-slate-600"
          >
            Close
          </button>
        </div>

        <div className="space-y-2">
          <Toggle
            label="Battle Director"
            hint="When off, no lines or system effects at all"
            on={active}
            onToggle={() => setActive(!active)}
          />
          <Toggle
            label="Use LLM"
            hint="When off, only built-in fallback lines are used"
            on={enabled}
            onToggle={() => setEnabled(!enabled)}
          />
          <Toggle
            label="Apply event effects"
            hint="Allow whitelisted events to trigger system-defined values (still system-decided)"
            on={allowEvents}
            onToggle={() => setAllowEvents(!allowEvents)}
          />
          <SegRow label="Tone" options={TONES} value={tone} onPick={setTone} disabled={!active} />
          <SegRow label="Enemy intent frequency" options={FREQS} value={frequency} onPick={setFrequency} disabled={!active} />
        </div>

        <p className="mt-3 text-[0.65rem] leading-relaxed text-slate-400">
          The director only produces lines and whitelisted suggestions; all values and outcomes are system-decided. The LLM cannot directly change HP, rewards, or saves.
        </p>
      </div>
    </div>
  );
}
