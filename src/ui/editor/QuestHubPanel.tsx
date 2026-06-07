import { useState } from 'react';
import { QuestEditorPanel } from './QuestEditorPanel';
import { QuestDirectorPanel } from './QuestDirectorPanel';

// Phase 101 — the 📜 Quest tab: hand-authoring (QuestEditorPanel) alongside the existing
// auto Quest Director config (QuestDirectorPanel), switched by a sub-tab.
export const QuestHubPanel = () => {
  const [sub, setSub] = useState<'authoring' | 'director'>('authoring');
  return (
    <div className="flex h-full flex-col">
      <div className="mb-2 flex gap-1.5">
        {(['authoring', 'director'] as const).map((s) => (
          <button key={s} onClick={() => setSub(s)} className={`rounded px-3 py-1 text-xs font-semibold ${sub === s ? 'bg-amber-600/30 text-amber-100' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
            {s === 'authoring' ? '✍ Authoring' : '👑 Director'}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1">
        {sub === 'authoring' ? <QuestEditorPanel /> : <QuestDirectorPanel />}
      </div>
    </div>
  );
};
