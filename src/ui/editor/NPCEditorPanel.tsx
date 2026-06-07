import { useMemo, useState } from 'react';
import { useEditorNpcStore } from '../../stores/editorNpcStore';
import { usePlayerStore } from '../../stores/playerStore';
import { NPC_TYPE_COLOR } from '../../types/editorNPC';
import { NPCPalettePanel } from './NPCPalettePanel';
import { NPCInspector } from './NPCInspector';

// Phase 88 / Phase 101 — NPC authoring tab. Left: archetype palette + area NPC list.
// Right: the full NPCInspector (identity, transform, model, dialogue, quest bindings).
export const NPCEditorPanel = () => {
  const addedNpcs = useEditorNpcStore((s) => s.addedNpcs);
  const removeNpc = useEditorNpcStore((s) => s.removeNpc);
  const areaId = usePlayerStore((s) => s.currentAreaId);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const placedHere = useMemo(() => addedNpcs.filter((n) => n.areaId === areaId), [addedNpcs, areaId]);
  const npc = addedNpcs.find((n) => n.id === selectedId) ?? null;

  return (
    <div className="flex h-full gap-3 text-sm">
      {/* left: palette + list */}
      <div className="flex w-48 shrink-0 flex-col">
        <NPCPalettePanel onCreated={(id) => setSelectedId(id)} />
        <p className="mt-2 mb-1.5 text-[10px] text-slate-500">Area NPCs · {placedHere.length}</p>
        <div className="flex-1 overflow-y-auto pr-1">
          {placedHere.map((n) => (
            <div key={n.id} className={`mb-0.5 flex w-full items-center gap-1.5 rounded px-2 py-1 text-xs ${selectedId === n.id ? 'bg-amber-600/30 text-amber-100' : 'text-slate-300 hover:bg-slate-800'}`}>
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: n.color ?? (n.npcType ? NPC_TYPE_COLOR[n.npcType] : '#fbbf24') }} />
              <button onClick={() => setSelectedId(n.id)} className="flex min-w-0 flex-1 items-center gap-1.5 text-left">
                <span className="flex-1 truncate">{n.displayName}</span>
                {n.npcType && <span className="truncate text-[9px] text-slate-500">{n.npcType}</span>}
              </button>
              <button onClick={() => { if (window.confirm(`Delete NPC "${n.displayName}"?`)) { removeNpc(n.id); if (selectedId === n.id) setSelectedId(null); } }} title="Delete NPC" className="shrink-0 rounded px-1 text-red-300 hover:bg-red-700/30">🗑</button>
            </div>
          ))}
          {placedHere.length === 0 && <p className="px-2 py-3 text-xs text-slate-500">No NPCs yet — create one above.</p>}
        </div>
      </div>

      {/* right: inspector */}
      <div className="flex-1 overflow-y-auto pr-1">
        {npc ? <NPCInspector npc={npc} /> : <div className="flex h-full items-center justify-center text-sm text-slate-500">Select an NPC, or create a new one.</div>}
      </div>
    </div>
  );
};
