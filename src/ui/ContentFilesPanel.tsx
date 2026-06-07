import { useState } from 'react';
import {
  EDITOR_CONTENT_DOMAINS,
  exportEditorProject,
  importEditorProject,
  exportDomainFile,
} from '../game/editor/editorContentRegistry';
import { DomainFileRow } from './editor/DomainFileRow';
import { downloadJson } from './editor/downloadJson';
import { useUiStore } from '../stores/uiStore';

// Phase 101 — play-mode tool to back up / restore editor content as files. Each domain
// (Scene Edits, NPCs & Dialogue, Triggers, Quests, Yokai Spawns, …) exports to its OWN JSON
// and imports back, so settings are organized into separate, re-loadable files (data never
// silently lost). Also offers a whole-project file and "export all as separate files".
export const ContentFilesPanel = () => {
  const close = useUiStore((s) => s.closePanel);
  const [msg, setMsg] = useState<string | null>(null);

  const exportAllSeparate = () => {
    let n = 0;
    for (const d of EDITOR_CONTENT_DOMAINS) {
      const file = exportDomainFile(d.id);
      if (file) { downloadJson(`lost-yokai-${d.id}.json`, file); n += 1; }
    }
    setMsg(`⬇ Exported ${n} domain files separately.`);
  };

  const exportProject = () => {
    downloadJson('lost-yokai-editor-project.json', exportEditorProject());
    setMsg('⬇ Exported the whole project (all domains) to one file.');
  };

  const onProjectFile = (text: string) => {
    let parsed: unknown;
    try { parsed = JSON.parse(text); } catch { setMsg('❌ Failed to parse JSON.'); return; }
    const r = importEditorProject(parsed);
    setMsg(r.applied.length ? `✅ Imported: ${r.applied.join(', ')}` : `❌ No importable domains (${r.skipped.join(', ')})`);
  };

  return (
    <div className="pointer-events-auto absolute right-4 top-16 z-[65] flex max-h-[80vh] w-[26rem] flex-col rounded-xl border border-violet-700/50 bg-slate-950/95 p-3 text-sm text-slate-200 shadow-2xl backdrop-blur">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-bold text-violet-200">💾 Content Files</h2>
        <button onClick={close} className="rounded px-2 text-slate-400 hover:bg-slate-800">✕</button>
      </div>
      <p className="mb-2 text-[11px] text-slate-500">Back up / restore each editor domain as its own JSON file. Separate from game saves; nothing is written to source files.</p>

      <div className="mb-2 flex flex-wrap gap-1.5">
        <button onClick={exportAllSeparate} className="rounded-md border border-violet-600/50 bg-violet-600/25 px-2.5 py-1 text-xs font-semibold text-violet-100 hover:bg-violet-600/35">⬇ Export all (separate files)</button>
        <button onClick={exportProject} className="rounded-md border border-slate-600 bg-slate-800/70 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-700">⬇ Whole project (1 file)</button>
        <label className="cursor-pointer rounded-md border border-emerald-700/50 bg-emerald-700/20 px-2.5 py-1 text-xs font-semibold text-emerald-100 hover:bg-emerald-700/30">
          ⬆ Import project<input type="file" accept="application/json,.json" onChange={(e) => { const f = e.target.files?.[0]; if (f) f.text().then(onProjectFile); e.target.value = ''; }} className="hidden" />
        </label>
      </div>

      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
        {EDITOR_CONTENT_DOMAINS.map((d) => <DomainFileRow key={d.id} domain={d} onMsg={setMsg} />)}
      </div>

      {msg && <p className="mt-2 rounded bg-slate-900/60 px-2 py-1.5 text-[11px] text-slate-300">{msg}</p>}
    </div>
  );
};
