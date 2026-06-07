import type { DialogueChoice, DialogueCondition, DialogueEffect, DialogueNode, DialogueTree } from '../../types/dialogue';
import { useEditorNpcStore } from '../../stores/editorNpcStore';

// Phase 88 — dialogue tree editor: list nodes, edit speaker/text/nextNodeId, add/delete
// nodes, set the root, branching (choices). Phase 98 — each choice can now carry an
// effect (startQuest/setWorldFlag/…) and a condition (questCompleted/hasItem/…) so editor
// NPC dialogue drives real game mechanics. Each change rebuilds the tree immutably.

const inp = 'rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-100';

// Phase 98 — mechanic editors. Each type maps to the id fields it needs.
const EFFECT_TYPES = ['startQuest', 'completeQuest', 'addItem', 'discoverYokai', 'setWorldFlag', 'updateObjective'] as const;
const COND_TYPES = ['hasItem', 'questInProgress', 'questCompleted', 'objectiveCompleted', 'doorUnlocked', 'codexDiscovered', 'worldFlagSet'] as const;
const EFFECT_FIELDS: Record<string, string[]> = {
  startQuest: ['questId'], completeQuest: ['questId'], addItem: ['itemId'],
  discoverYokai: ['yokaiId'], setWorldFlag: ['flag'], updateObjective: ['questId', 'objectiveId'],
};
const COND_FIELDS: Record<string, string[]> = {
  hasItem: ['targetId'], questInProgress: ['targetId'], questCompleted: ['targetId'],
  objectiveCompleted: ['questId', 'objectiveId'], doorUnlocked: ['doorId'],
  codexDiscovered: ['yokaiId'], worldFlagSet: ['flag'],
};

// Generic type+id-fields editor for a DialogueEffect / DialogueCondition object.
const MechEditor = ({ label, types, fields, value, onChange }: {
  label: string;
  types: readonly string[];
  fields: Record<string, string[]>;
  value: Record<string, unknown> | undefined;
  onChange: (v: Record<string, unknown> | undefined) => void;
}) => {
  const type = (value?.type as string) ?? '';
  const keys = type ? fields[type] ?? [] : [];
  return (
    <div className="flex flex-wrap items-center gap-1 pl-6 text-[10px] text-slate-400">
      <span className="w-10 shrink-0">{label}</span>
      <select
        value={type}
        onChange={(e) => {
          const t = e.target.value;
          if (!t) return onChange(undefined);
          const next: Record<string, unknown> = { type: t };
          (fields[t] ?? []).forEach((k) => { next[k] = (value?.[k] as string) ?? ''; });
          onChange(next);
        }}
        className={inp}
      >
        <option value="">(none)</option>
        {types.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>
      {keys.map((k) => (
        <input
          key={k}
          value={(value?.[k] as string) ?? ''}
          placeholder={k}
          onChange={(e) => onChange({ ...(value ?? { type }), [k]: e.target.value })}
          className={`w-24 ${inp}`}
        />
      ))}
    </div>
  );
};

export const DialogueTreeEditor = ({ treeId }: { treeId: string }) => {
  const tree = useEditorNpcStore((s) => s.dialogueTrees[treeId]);
  const upsert = useEditorNpcStore((s) => s.upsertDialogueTree);
  if (!tree) return <p className="text-xs text-slate-500">Dialogue tree not found.</p>;

  const nodeIds = Object.keys(tree.nodes);
  const save = (next: DialogueTree) => upsert(next);

  const patchNode = (nodeId: string, patch: Partial<DialogueNode>) =>
    save({ ...tree, nodes: { ...tree.nodes, [nodeId]: { ...tree.nodes[nodeId], ...patch } } });

  const addNode = () => {
    const id = `node_${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
    save({ ...tree, nodes: { ...tree.nodes, [id]: { id, speaker: 'NPC', text: '...', nextNodeId: null } } });
  };

  const deleteNode = (nodeId: string) => {
    if (nodeIds.length <= 1) return;
    const nodes = { ...tree.nodes };
    delete nodes[nodeId];
    const rootNodeId = tree.rootNodeId === nodeId ? Object.keys(nodes)[0] : tree.rootNodeId;
    save({ ...tree, rootNodeId, nodes });
  };

  // ── choices ──
  const setChoices = (nodeId: string, choices: DialogueChoice[]) => patchNode(nodeId, { choices: choices.length ? choices : undefined });
  const addChoice = (nodeId: string) => {
    const node = tree.nodes[nodeId];
    const id = `choice_${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
    setChoices(nodeId, [...(node.choices ?? []), { id, text: 'Option', nextNodeId: null }]);
  };
  const patchChoice = (nodeId: string, choiceId: string, patch: Partial<DialogueChoice>) => {
    const node = tree.nodes[nodeId];
    setChoices(nodeId, (node.choices ?? []).map((c) => (c.id === choiceId ? { ...c, ...patch } : c)));
  };
  const deleteChoice = (nodeId: string, choiceId: string) => {
    const node = tree.nodes[nodeId];
    setChoices(nodeId, (node.choices ?? []).filter((c) => c.id !== choiceId));
  };

  const NodeTarget = ({ value, onChange }: { value: string | null | undefined; onChange: (v: string | null) => void }) => (
    <select value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} className={inp}>
      <option value="">(end)</option>
      {nodeIds.map((nid) => <option key={nid} value={nid}>{nid}</option>)}
    </select>
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-slate-400">Tree <span className="text-slate-300">{tree.id}</span> · root {tree.rootNodeId}</span>
        <button onClick={addNode} className="rounded border border-violet-600/50 bg-violet-600/20 px-2 py-0.5 text-[11px] text-violet-100 hover:bg-violet-600/30">+ Node</button>
      </div>
      <div className="space-y-2">
        {nodeIds.map((nid) => {
          const node = tree.nodes[nid];
          const isRoot = tree.rootNodeId === nid;
          return (
            <div key={nid} className="space-y-1 rounded bg-slate-900/60 p-1.5">
              <div className="flex items-center gap-1.5 text-[10px]">
                <span className="font-mono text-slate-500">{nid}</span>
                {isRoot ? <span className="rounded bg-amber-600/30 px-1 text-amber-200">root</span>
                  : <button onClick={() => save({ ...tree, rootNodeId: nid })} className="rounded px-1 text-slate-400 hover:bg-slate-800">Set as root</button>}
                <button onClick={() => deleteNode(nid)} disabled={nodeIds.length <= 1} className="ml-auto rounded px-1 text-red-300 hover:bg-red-700/30 disabled:opacity-30">🗑</button>
              </div>
              <div className="flex gap-1.5">
                <input value={node.speaker} onChange={(e) => patchNode(nid, { speaker: e.target.value })} placeholder="speaker" className={`w-28 ${inp}`} />
                <input value={node.text} onChange={(e) => patchNode(nid, { text: e.target.value })} placeholder="text" className={`flex-1 ${inp}`} />
              </div>
              {!node.choices?.length && (
                <label className="flex items-center gap-1.5 text-[10px] text-slate-400">
                  <span className="w-12 shrink-0">next →</span>
                  <NodeTarget value={node.nextNodeId} onChange={(v) => patchNode(nid, { nextNodeId: v })} />
                </label>
              )}
              {/* choices (branching + mechanics) */}
              {(node.choices ?? []).map((c) => (
                <div key={c.id} className="space-y-0.5 rounded bg-slate-950/30 p-1">
                  <div className="flex items-center gap-1 pl-3 text-[10px]">
                    <span className="text-slate-500">↳</span>
                    <input value={c.text} onChange={(e) => patchChoice(nid, c.id, { text: e.target.value })} placeholder="choice" className={`flex-1 ${inp}`} />
                    <NodeTarget value={c.nextNodeId} onChange={(v) => patchChoice(nid, c.id, { nextNodeId: v })} />
                    <button onClick={() => deleteChoice(nid, c.id)} className="rounded px-1 text-red-300 hover:bg-red-700/30">✕</button>
                  </div>
                  <MechEditor
                    label="effect" types={EFFECT_TYPES} fields={EFFECT_FIELDS}
                    value={c.effect as unknown as Record<string, unknown> | undefined}
                    onChange={(v) => patchChoice(nid, c.id, { effect: v as unknown as DialogueEffect | undefined })}
                  />
                  <MechEditor
                    label="cond" types={COND_TYPES} fields={COND_FIELDS}
                    value={c.condition as unknown as Record<string, unknown> | undefined}
                    onChange={(v) => patchChoice(nid, c.id, { condition: v as unknown as DialogueCondition | undefined })}
                  />
                </div>
              ))}
              <button onClick={() => addChoice(nid)} className="ml-3 rounded px-1.5 py-0.5 text-[10px] text-emerald-300 hover:bg-emerald-700/20">+ Choice (branch)</button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
