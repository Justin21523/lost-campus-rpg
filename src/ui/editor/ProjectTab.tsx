import { useState } from 'react';
import {
  EDITOR_CONTENT_DOMAINS,
  exportEditorProject,
  importEditorProject,
  clearEditorContent,
} from '../../game/editor/editorContentRegistry';

// Phase 85 — Project / IO tab: one-click Export / Import of the WHOLE editor project
// (all content domains) as a single JSON, plus per-domain + global reset. Separate from
// the game save; round-trips through the live stores + localStorage (never writes source).

const Btn = ({ onClick, children, tone = 'slate', disabled }: { onClick: () => void; children: React.ReactNode; tone?: 'slate' | 'violet' | 'emerald' | 'red'; disabled?: boolean }) => {
  const tones: Record<string, string> = {
    slate: 'border-slate-600 bg-slate-800/70 hover:bg-slate-700 text-slate-100',
    violet: 'border-violet-600/50 bg-violet-600/25 hover:bg-violet-600/35 text-violet-100',
    emerald: 'border-emerald-700/50 bg-emerald-700/20 hover:bg-emerald-700/30 text-emerald-100',
    red: 'border-red-700/50 bg-red-700/20 hover:bg-red-700/30 text-red-100',
  };
  return <button onClick={onClick} disabled={disabled} className={`rounded-md border px-3 py-1.5 text-xs font-semibold disabled:opacity-40 ${tones[tone]}`}>{children}</button>;
};

const Head = ({ children }: { children: React.ReactNode }) => (
  <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-violet-300">{children}</h3>
);

export const ProjectTab = () => {
  const [msg, setMsg] = useState<string | null>(null);
  const [paste, setPaste] = useState('');
  // bump to re-read domain summaries after any mutation
  const [, setTick] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  const doExport = () => {
    const file = exportEditorProject();
    const text = JSON.stringify(file, null, 2);
    try { void navigator.clipboard?.writeText(text); } catch { /* ignore */ }
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lost-yokai-editor-project.json';
    a.click();
    URL.revokeObjectURL(url);
    setMsg(`已匯出 ${Object.keys(file.domains).length} 個 domain(已下載 + 複製到剪貼簿)。`);
  };

  const applyImport = (text: string) => {
    if (!window.confirm('匯入會覆蓋目前所有 editor 內容(不影響遊戲存檔)。確定?')) return;
    let parsed: unknown;
    try { parsed = JSON.parse(text); } catch { setMsg('❌ JSON 解析失敗。'); return; }
    const r = importEditorProject(parsed);
    refresh();
    setMsg(r.applied.length ? `✅ 已匯入:${r.applied.join(', ')}${r.skipped.length ? ` · 略過:${r.skipped.join(', ')}` : ''}` : `❌ 沒有可匯入的 domain(${r.skipped.join(', ')})`);
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    f.text().then(applyImport).catch(() => setMsg('❌ 讀檔失敗。'));
    e.target.value = '';
  };

  return (
    <div className="space-y-5 text-sm">
      <section>
        <Head>Export — 整個 editor 專案</Head>
        <Btn tone="violet" onClick={doExport}>⬇ 匯出 project JSON</Btn>
        <p className="mt-1 text-[11px] text-slate-500">下載 lost-yokai-editor-project.json(同時複製到剪貼簿)。與遊戲存檔分離。</p>
      </section>

      <section>
        <Head>Import</Head>
        <label className="mb-2 inline-block cursor-pointer rounded-md border border-slate-600 bg-slate-800/70 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-700">
          📂 選擇 JSON 檔
          <input type="file" accept="application/json,.json" onChange={onFile} className="hidden" />
        </label>
        <textarea
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          placeholder="…或直接貼上 project JSON"
          className="h-24 w-full rounded bg-slate-800 px-2 py-1.5 text-[11px] text-slate-100"
        />
        <div className="mt-1.5">
          <Btn tone="emerald" disabled={!paste.trim()} onClick={() => applyImport(paste)}>⬆ 從貼上的內容匯入</Btn>
        </div>
      </section>

      <section>
        <Head>Domains</Head>
        <div className="space-y-1">
          {EDITOR_CONTENT_DOMAINS.map((d) => (
            <div key={d.id} className="flex items-center gap-2 rounded bg-slate-900/50 px-2 py-1.5 text-xs">
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-slate-200">{d.label}</div>
                <div className="truncate text-[10px] text-slate-500">{d.summary()}</div>
              </div>
              <Btn onClick={() => { if (window.confirm(`重設「${d.label}」?`)) { d.clear(); refresh(); setMsg(`已重設 ${d.label}。`); } }}>Reset</Btn>
            </div>
          ))}
        </div>
        <div className="mt-2">
          <Btn tone="red" onClick={() => { if (window.confirm('清空所有 editor 內容(不影響遊戲存檔)。確定?')) { clearEditorContent(); refresh(); setMsg('已清空所有 editor 內容。'); } }}>⚠ 清空所有 editor 內容</Btn>
        </div>
      </section>

      {msg && <p className="rounded bg-slate-900/60 px-2 py-1.5 text-[11px] text-slate-300">{msg}</p>}
    </div>
  );
};
