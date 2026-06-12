import { useMemo } from 'react';
import type { EditorNpc, } from '../../types/editorNPC';
import type { DialogueCondition } from '../../types/dialogue';
import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { listDialogueTreeIds } from '../../game/dialogue/dialogueRegistry';
import { MechEditor, dinp } from './dialogueEditorShared';
import { lbl } from './triggerEditorShared';

// Phase 6c (POLI port) — manage an NPC's condition-gated dialogue trees. On interact the first tree (in this
// order) whose condition passes is played; the single dialogueTreeId mirrors entry [0] for back-compat. For
// editor-owned trees the tree-level condition + label are editable here.
type Mech = Record<string, unknown> & { type: string };

export const NpcDialogueTreesEditor = ({ npc }: { npc: EditorNpc }) => {
  const update = useEditorNpcStore((s) => s.updateNpc);
  const upsert = useEditorNpcStore((s) => s.upsertDialogueTree);
  const dialogueTrees = useEditorNpcStore((s) => s.dialogueTrees);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const treeIds = useMemo(() => listDialogueTreeIds(), [dialogueTrees]);

  const list = npc.dialogueTreeIds ?? (npc.dialogueTreeId ? [npc.dialogueTreeId] : []);
  const setList = (next: string[]) => update(npc.id, { dialogueTreeIds: next.length ? next : undefined, dialogueTreeId: next[0] ?? null });
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    setList(next);
  };

  return (
    <div className="space-y-1 rounded border border-slate-700/60 bg-slate-900/40 p-2">
      <div className="flex items-center gap-2">
        <span className={lbl}>condition-gated trees · {list.length} (first match wins)</span>
        <button onClick={() => setList([...list, treeIds[0]?.id ?? ''])} className="rounded px-1 text-[10px] text-emerald-300 hover:bg-emerald-700/20">+ tree</button>
      </div>
      {list.length === 0 && <p className="text-[10px] text-slate-500">No trees — add one (or assign dialogueTreeId below).</p>}
      {list.map((id, i) => {
        const editorTree = dialogueTrees[id];
        return (
          <div key={`${id}-${i}`} className="space-y-1 rounded border border-slate-700/50 bg-slate-900/50 p-1.5">
            <div className="flex items-center gap-1">
              <span className="w-5 font-mono text-[10px] text-slate-500">#{i + 1}</span>
              <select value={id} onChange={(e) => setList(list.map((x, k) => (k === i ? e.target.value : x)))} className={`flex-1 ${dinp}`}>
                {treeIds.map((t) => <option key={t.id} value={t.id}>{t.source === 'editor' ? '✎ ' : ''}{t.id}</option>)}
              </select>
              <button onClick={() => move(i, -1)} disabled={i === 0} className="rounded px-1 text-[10px] text-slate-400 hover:bg-slate-800 disabled:opacity-30">▲</button>
              <button onClick={() => move(i, 1)} disabled={i === list.length - 1} className="rounded px-1 text-[10px] text-slate-400 hover:bg-slate-800 disabled:opacity-30">▼</button>
              <button onClick={() => setList(list.filter((_, k) => k !== i))} className="rounded px-1 text-[10px] text-red-300 hover:bg-red-700/30">✕</button>
            </div>
            {editorTree ? (
              <div className="flex flex-wrap items-center gap-1 pl-6">
                <input value={editorTree.label ?? ''} placeholder="label (e.g. After rescue)" onChange={(e) => upsert({ ...editorTree, label: e.target.value || undefined })} className={`w-40 ${dinp}`} />
                <span className="text-[10px] text-slate-500">if</span>
                <MechEditor kind="condition" value={editorTree.condition as Mech | undefined} onChange={(v) => upsert({ ...editorTree, condition: v as unknown as DialogueCondition | undefined })} />
              </div>
            ) : (
              <p className="pl-6 text-[10px] text-slate-500">seed tree — gate condition not editable here (always eligible)</p>
            )}
          </div>
        );
      })}
    </div>
  );
};
