import type { EditorBattleDialogue, EditorEncounter } from '../../types/editorEncounter';

// Phase 92 — edit the six battle-dialogue line groups (one line per row).
const GROUPS: { key: keyof EditorBattleDialogue; label: string }[] = [
  { key: 'battleStart', label: 'Battle start (battleStart)' },
  { key: 'lowHp', label: 'Took damage (lowHp)' },
  { key: 'useSpecial', label: 'Attack/Special (useSpecial)' },
  { key: 'bossPhaseChange', label: 'Boss phase change (bossPhaseChange)' },
  { key: 'victory', label: 'Player victory (victory)' },
  { key: 'defeat', label: 'Enemy defeated (defeat)' },
];

const toLines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);

export const BattleDialogueEditor = ({ enc, onChange }: { enc: EditorEncounter; onChange: (patch: Partial<EditorEncounter>) => void }) => {
  const d = enc.battleDialogue ?? {};
  const setGroup = (key: keyof EditorBattleDialogue, text: string) => {
    const lines = toLines(text);
    onChange({ battleDialogue: { ...d, [key]: lines.length ? lines : undefined } });
  };
  return (
    <div className="space-y-2">
      {GROUPS.map((g) => (
        <label key={g.key} className="flex flex-col gap-0.5">
          <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{g.label}</span>
          <textarea
            value={(d[g.key] ?? []).join('\n')}
            onChange={(e) => setGroup(g.key, e.target.value)}
            placeholder="One line per row"
            className="h-14 w-full rounded bg-slate-800 px-2 py-1 text-[11px] text-slate-100"
          />
        </label>
      ))}
      <p className="text-[10px] text-slate-500">One line per row; a random one is shown during battle.</p>
    </div>
  );
};
