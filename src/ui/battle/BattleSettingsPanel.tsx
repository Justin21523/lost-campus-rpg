import { useBattleDirectorStore } from '../../stores/battleDirectorStore';
import type { DirectorFrequency, DirectorTone } from '../../stores/battleDirectorStore';

// Phase 76 — in-battle settings for the LLM Battle Director. Edits the director
// store only (display/flavour + whether validated events apply system effects).
// It never touches combat resolution — turning everything off yields a pure,
// deterministic battle.

const TONES: { value: DirectorTone; label: string }[] = [
  { value: 'heroic', label: '熱血' },
  { value: 'dramatic', label: '戲劇' },
  { value: 'comedic', label: '詼諧' },
  { value: 'tense', label: '緊張' },
];

const FREQS: { value: DirectorFrequency; label: string }[] = [
  { value: 'low', label: '低' },
  { value: 'normal', label: '中' },
  { value: 'high', label: '高' },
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
          <h3 className="text-lg font-black text-indigo-100">⚙ 戰鬥導演設定</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-700 px-3 py-1 text-sm font-bold text-white hover:bg-slate-600"
          >
            關閉
          </button>
        </div>

        <div className="space-y-2">
          <Toggle
            label="戰鬥導演"
            hint="關閉後完全沒有台詞與系統效果"
            on={active}
            onToggle={() => setActive(!active)}
          />
          <Toggle
            label="使用 LLM"
            hint="關閉則只用內建備援台詞"
            on={enabled}
            onToggle={() => setEnabled(!enabled)}
          />
          <Toggle
            label="套用事件效果"
            hint="允許白名單事件觸發系統定義的數值（仍由系統決定）"
            on={allowEvents}
            onToggle={() => setAllowEvents(!allowEvents)}
          />
          <SegRow label="語氣" options={TONES} value={tone} onPick={setTone} disabled={!active} />
          <SegRow label="敵方意圖頻率" options={FREQS} value={frequency} onPick={setFrequency} disabled={!active} />
        </div>

        <p className="mt-3 text-[0.65rem] leading-relaxed text-slate-400">
          導演只產生台詞與白名單建議；所有數值與勝負皆由系統決定，LLM 無法直接修改 HP、獎勵或存檔。
        </p>
      </div>
    </div>
  );
}
