import { useMemo, useState } from 'react';
import type { EditorSpawnDisplayMode } from '../../types/editorSpirit';
import { SPIRIT_DEFINITIONS } from '../../data/spiritDefinitions';
import { useEditorSpiritStore } from '../../stores/editorSpiritStore';
import { usePlayerStore } from '../../stores/playerStore';
import { SpiritPlacementTool } from '../../game/editor/SpiritPlacementTool';
import { SpiritSpawnInspector } from './SpiritSpawnInspector';

const DISPLAY_MODES: { id: EditorSpawnDisplayMode; label: string }[] = [
  { id: 'stub', label: 'Stub' },
  { id: 'marker', label: 'Marker' },
  { id: 'debug', label: 'Debug' },
];

export const SpiritPlacementEditor = () => {
  const rules = useEditorSpiritStore((s) => s.rules);
  const selectedRuleId = useEditorSpiritStore((s) => s.selectedRuleId);
  const selectRule = useEditorSpiritStore((s) => s.selectRule);
  const displayMode = useEditorSpiritStore((s) => s.displayMode);
  const setDisplayMode = useEditorSpiritStore((s) => s.setDisplayMode);
  const areaId = usePlayerStore((s) => s.currentAreaId);

  const [query, setQuery] = useState('');
  const [paletteId, setPaletteId] = useState<string>(SPIRIT_DEFINITIONS[0]?.id ?? '');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SPIRIT_DEFINITIONS.filter((y) => !q || y.id.toLowerCase().includes(q) || y.commonEnglishName.toLowerCase().includes(q) || y.chineseNameTW.toLowerCase().includes(q));
  }, [query]);

  const areaRules = rules.filter((r) => r.zoneId === areaId);
  const selected = rules.find((r) => r.id === selectedRuleId) ?? null;

  return (
    <div className="flex h-full gap-3 text-sm">
      {/* left: palette + placed list */}
      <div className="flex w-52 shrink-0 flex-col">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search spirit…" className="mb-1.5 rounded bg-slate-800 px-2 py-1 text-xs text-slate-100" />
        <div className="mb-1.5 max-h-40 overflow-y-auto rounded border border-slate-800">
          {list.map((y) => (
            <button key={y.id} onClick={() => setPaletteId(y.id)} className={`block w-full truncate px-2 py-1 text-left text-xs ${paletteId === y.id ? 'bg-violet-600/30 text-violet-100' : 'text-slate-300 hover:bg-slate-800'}`}>
              {y.commonEnglishName}
            </button>
          ))}
        </div>
        <SpiritPlacementTool spiritId={paletteId} onPlaced={(id) => selectRule(id)} />

        <div className="mt-2 mb-1 flex items-center gap-1">
          <span className="text-[10px] uppercase text-slate-500">Show</span>
          {DISPLAY_MODES.map((m) => (
            <button key={m.id} onClick={() => setDisplayMode(m.id)} className={`rounded px-1.5 py-0.5 text-[10px] ${displayMode === m.id ? 'bg-fuchsia-600/40 text-fuchsia-100' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>{m.label}</button>
          ))}
        </div>

        <p className="mb-1 text-[10px] text-slate-500">Area spawns · {areaRules.length}</p>
        <div className="flex-1 overflow-y-auto pr-1">
          {areaRules.map((r) => (
            <button key={r.id} onClick={() => selectRule(r.id)} className={`mb-0.5 flex w-full items-center gap-1 rounded px-2 py-1 text-left text-xs ${selectedRuleId === r.id ? 'bg-amber-600/30 text-amber-100' : 'text-slate-300 hover:bg-slate-800'}`}>
              <span className="flex-1 truncate">{r.name || r.spiritId}</span>
              <span className="text-[9px] text-slate-500">{r.behaviorType}</span>
            </button>
          ))}
          {areaRules.length === 0 && <p className="px-2 py-3 text-xs text-slate-500">No spawns yet — place one above.</p>}
        </div>
      </div>

      {/* right: inspector */}
      <div className="flex-1 overflow-y-auto pr-1">
        {selected ? <SpiritSpawnInspector rule={selected} /> : <div className="flex h-full items-center justify-center text-sm text-slate-500">Select a spawn, or place a new one from the palette.</div>}
      </div>
    </div>
  );
};
