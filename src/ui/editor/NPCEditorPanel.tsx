import { useMemo, useState } from 'react';
import type { EditorNpc } from '../../types/editorNPC';
import { MODEL_ASSETS } from '../../data/yokaiModelAssets';
import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { usePlayerStore } from '../../stores/playerStore';
import { listDialogueTreeIds } from '../../game/dialogue/dialogueRegistry';
import { NPCPlacementTool } from '../../game/editor/NPCPlacementTool';
import { DialogueTreeEditor } from './DialogueTreeEditor';
import { DialoguePreviewPanel } from './DialoguePreviewPanel';

const inp = 'w-full rounded bg-slate-800 px-2 py-1 text-xs text-slate-100';
const lbl = 'text-[10px] font-semibold uppercase tracking-wide text-slate-400';

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="flex flex-col gap-0.5">
    <span className={lbl}>{label}</span>
    {children}
  </label>
);

const csv = (a: string[]) => a.join(', ');
const parseCsv = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

export const NPCEditorPanel = () => {
  const addedNpcs = useEditorNpcStore((s) => s.addedNpcs);
  const dialogueTrees = useEditorNpcStore((s) => s.dialogueTrees);
  const updateNpc = useEditorNpcStore((s) => s.updateNpc);
  const removeNpc = useEditorNpcStore((s) => s.removeNpc);
  const createDialogueTree = useEditorNpcStore((s) => s.createDialogueTree);
  const areaId = usePlayerStore((s) => s.currentAreaId);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tab, setTab] = useState<'fields' | 'dialogue' | 'preview'>('fields');

  const placedHere = useMemo(() => addedNpcs.filter((n) => n.areaId === areaId), [addedNpcs, areaId]);
  const npc = addedNpcs.find((n) => n.id === selectedId) ?? null;
  const set = (patch: Partial<EditorNpc>) => { if (npc) updateNpc(npc.id, patch); };

  const treeIsEditor = !!(npc?.dialogueTreeId && dialogueTrees[npc.dialogueTreeId]);
  const modelIds = useMemo(() => Object.keys(MODEL_ASSETS), []);
  // listDialogueTreeIds reads the store via getState; recompute when dialogueTrees changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const treeIds = useMemo(() => listDialogueTreeIds(), [dialogueTrees]);

  return (
    <div className="flex h-full gap-3 text-sm">
      {/* left: list + create */}
      <div className="flex w-44 shrink-0 flex-col">
        <NPCPlacementTool onCreated={(id) => { setSelectedId(id); setTab('fields'); }} />
        <p className="mt-1 mb-1.5 text-[10px] text-slate-500">Area NPCs · {placedHere.length}</p>
        <div className="flex-1 overflow-y-auto pr-1">
          {placedHere.map((n) => (
            <button key={n.id} onClick={() => setSelectedId(n.id)} className={`mb-0.5 block w-full truncate rounded px-2 py-1 text-left text-xs ${selectedId === n.id ? 'bg-amber-600/30 text-amber-100' : 'text-slate-300 hover:bg-slate-800'}`}>
              {n.displayName}
            </button>
          ))}
          {placedHere.length === 0 && <p className="px-2 py-3 text-xs text-slate-500">No NPCs yet — create one above.</p>}
        </div>
      </div>

      {/* right: editor */}
      {!npc ? (
        <div className="flex flex-1 items-center justify-center text-sm text-slate-500">Select an NPC, or create a new one.</div>
      ) : (
        <div className="flex-1 overflow-y-auto pr-1">
          <div className="mb-2 flex items-center gap-2">
            <h3 className="flex-1 truncate text-base font-bold text-amber-100">{npc.displayName}</h3>
            <button onClick={() => { removeNpc(npc.id); setSelectedId(null); }} className="rounded border border-red-700/50 bg-red-700/15 px-2 py-1 text-xs text-red-200 hover:bg-red-700/25">🗑 Remove</button>
          </div>

          <div className="mb-2 flex gap-1.5">
            {(['fields', 'dialogue', 'preview'] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`rounded px-2.5 py-1 text-xs font-semibold ${tab === t ? 'bg-violet-600/30 text-violet-100' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
                {t === 'fields' ? 'Fields' : t === 'dialogue' ? 'Dialogue Tree' : 'Preview'}
              </button>
            ))}
          </div>

          {tab === 'fields' && (
            <div className="grid grid-cols-2 gap-2">
              <Field label="displayName"><input value={npc.displayName} onChange={(e) => set({ displayName: e.target.value })} className={inp} /></Field>
              <Field label="role"><input value={npc.role} onChange={(e) => set({ role: e.target.value })} className={inp} /></Field>
              <Field label="zoneId (area)"><input value={npc.areaId} disabled className={`${inp} opacity-60`} /></Field>
              <Field label="interactionLabel"><input value={npc.interactionLabel} onChange={(e) => set({ interactionLabel: e.target.value })} className={inp} /></Field>
              <Field label="modelAssetId">
                <select value={npc.modelAssetId ?? ''} onChange={(e) => set({ modelAssetId: e.target.value || null })} className={inp}>
                  <option value="">(capsule stub)</option>
                  {modelIds.map((id) => <option key={id} value={id}>{id}</option>)}
                </select>
              </Field>
              <Field label="scheduleProfileId"><input value={npc.scheduleProfileId ?? ''} onChange={(e) => set({ scheduleProfileId: e.target.value || null })} className={inp} /></Field>
              <Field label="relatedQuestIds (,)"><input value={csv(npc.relatedQuestIds)} onChange={(e) => set({ relatedQuestIds: parseCsv(e.target.value) })} className={inp} /></Field>
              <Field label="relatedYokaiIds (,)"><input value={csv(npc.relatedYokaiIds)} onChange={(e) => set({ relatedYokaiIds: parseCsv(e.target.value) })} className={inp} /></Field>
              <Field label="tags (,)"><input value={csv(npc.tags)} onChange={(e) => set({ tags: parseCsv(e.target.value) })} className={inp} /></Field>
              <Field label="color"><input type="color" value={npc.color} onChange={(e) => set({ color: e.target.value })} className="h-7 w-full rounded bg-slate-800" /></Field>
            </div>
          )}

          {tab === 'dialogue' && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Field label="dialogueTreeId">
                  <select value={npc.dialogueTreeId ?? ''} onChange={(e) => set({ dialogueTreeId: e.target.value || null })} className={inp}>
                    <option value="">(none)</option>
                    {treeIds.map((t) => <option key={t.id} value={t.id}>{t.source === 'editor' ? '✎ ' : ''}{t.id}</option>)}
                  </select>
                </Field>
                <button onClick={() => { const id = createDialogueTree(npc.displayName); set({ dialogueTreeId: id }); }} className="mt-4 shrink-0 rounded border border-emerald-700/50 bg-emerald-700/20 px-2 py-1 text-xs text-emerald-100 hover:bg-emerald-700/30">+ New dialogue tree</button>
              </div>
              {npc.dialogueTreeId && treeIsEditor && <DialogueTreeEditor treeId={npc.dialogueTreeId} />}
              {npc.dialogueTreeId && !treeIsEditor && <p className="text-[11px] text-slate-500">This is a seed dialogue tree (read-only). Use "+ New dialogue tree" to create an editable one.</p>}
              {!npc.dialogueTreeId && <p className="text-[11px] text-slate-500">No dialogue tree assigned yet.</p>}
            </div>
          )}

          {tab === 'preview' && (
            npc.dialogueTreeId ? <DialoguePreviewPanel treeId={npc.dialogueTreeId} /> : <p className="text-[11px] text-slate-500">Assign a dialogueTreeId first.</p>
          )}
        </div>
      )}
    </div>
  );
};
