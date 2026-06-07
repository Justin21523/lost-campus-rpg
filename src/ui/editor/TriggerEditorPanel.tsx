import { useState } from 'react';
import type { EditorTriggerDisplayMode, EditorTriggerType } from '../../types/editorTrigger';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { usePlayerStore } from '../../stores/playerStore';
import { TriggerPlacementTool } from '../../game/editor/TriggerPlacementTool';
import { TriggerInspector } from './TriggerInspector';

const TRIGGER_TYPES: EditorTriggerType[] = [
  'interactionPoint', 'explorationPoint', 'travelGate', 'zoneGate',
  'randomEventTrigger', 'activityTrigger', 'battleTrigger', 'bossGate', 'hiddenYokaiTrigger', 'questBoard',
];
const DISPLAY_MODES: { id: EditorTriggerDisplayMode; label: string }[] = [
  { id: 'box', label: 'Box' }, { id: 'marker', label: 'Marker' }, { id: 'debug', label: 'Debug' },
];

export const TriggerEditorPanel = () => {
  const triggers = useEditorTriggerStore((s) => s.triggers);
  const selectedTriggerId = useEditorTriggerStore((s) => s.selectedTriggerId);
  const selectTrigger = useEditorTriggerStore((s) => s.selectTrigger);
  const displayMode = useEditorTriggerStore((s) => s.displayMode);
  const setDisplayMode = useEditorTriggerStore((s) => s.setDisplayMode);
  const areaId = usePlayerStore((s) => s.currentAreaId);

  const [type, setType] = useState<EditorTriggerType>('travelGate');
  const areaTriggers = triggers.filter((t) => t.zoneId === areaId);
  const selected = triggers.find((t) => t.id === selectedTriggerId) ?? null;

  return (
    <div className="flex h-full gap-3 text-sm">
      <div className="flex w-52 shrink-0 flex-col">
        <select value={type} onChange={(e) => setType(e.target.value as EditorTriggerType)} className="mb-1.5 rounded bg-slate-800 px-2 py-1 text-xs text-slate-100">
          {TRIGGER_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <TriggerPlacementTool triggerType={type} onPlaced={(id) => selectTrigger(id)} />

        <div className="mt-2 mb-1 flex items-center gap-1">
          <span className="text-[10px] uppercase text-slate-500">Show</span>
          {DISPLAY_MODES.map((m) => (
            <button key={m.id} onClick={() => setDisplayMode(m.id)} className={`rounded px-1.5 py-0.5 text-[10px] ${displayMode === m.id ? 'bg-sky-600/40 text-sky-100' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>{m.label}</button>
          ))}
        </div>

        <p className="mb-1 text-[10px] text-slate-500">Area triggers · {areaTriggers.length}</p>
        <div className="flex-1 overflow-y-auto pr-1">
          {areaTriggers.map((t) => (
            <button key={t.id} onClick={() => selectTrigger(t.id)} className={`mb-0.5 flex w-full items-center gap-1 rounded px-2 py-1 text-left text-xs ${selectedTriggerId === t.id ? 'bg-sky-600/30 text-sky-100' : 'text-slate-300 hover:bg-slate-800'}`}>
              <span className="flex-1 truncate">{t.triggerType}</span>
              <span className="truncate text-[9px] text-slate-500">{t.targetAreaId ?? t.encounterId ?? t.activityId ?? ''}</span>
            </button>
          ))}
          {areaTriggers.length === 0 && <p className="px-2 py-3 text-xs text-slate-500">No triggers yet — place one above.</p>}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pr-1">
        {selected ? <TriggerInspector trigger={selected} /> : <div className="flex h-full items-center justify-center text-sm text-slate-500">Select a trigger, or place one above.</div>}
      </div>
    </div>
  );
};
