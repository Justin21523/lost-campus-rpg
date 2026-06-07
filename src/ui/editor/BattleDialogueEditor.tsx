import type { EditorBattleDialogue, EditorEncounter } from '../../types/editorEncounter';

// Phase 92 — edit the six battle-dialogue line groups (one line per row).
const GROUPS: { key: keyof EditorBattleDialogue; label: string }[] = [
  { key: 'battleStart', label: '開戰 (battleStart)' },
  { key: 'lowHp', label: '被攻擊 (lowHp)' },
  { key: 'useSpecial', label: '攻擊/必殺 (useSpecial)' },
  { key: 'bossPhaseChange', label: 'Boss 階段轉換 (bossPhaseChange)' },
  { key: 'victory', label: '玩家勝利 (victory)' },
  { key: 'defeat', label: '敵方倒下 (defeat)' },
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
            placeholder="一行一句"
            className="h-14 w-full rounded bg-slate-800 px-2 py-1 text-[11px] text-slate-100"
          />
        </label>
      ))}
      <p className="text-[10px] text-slate-500">每行一句;戰鬥中隨機挑一句顯示。</p>
    </div>
  );
};
