import type { EditorTriggerDisplayMode } from '../../types/editorTrigger';
import { gateConfig, TRIGGER_COLOR } from '../../types/editorTrigger';
import { useEditorTriggerStore } from '../../stores/editorTriggerStore';
import { usePlayerStore } from '../../stores/playerStore';
import { TriggerPalettePanel } from './TriggerPalettePanel';
import { TriggerInspector } from './TriggerInspector';

const DISPLAY_MODES: { id: EditorTriggerDisplayMode; label: string }[] = [
  { id: 'box', label: 'Box' }, { id: 'marker', label: 'Marker' }, { id: 'debug', label: 'Debug' },
];

export const TriggerEditorPanel = () => {
  const triggers = useEditorTriggerStore((s) => s.triggers);
  const selectedTriggerId = useEditorTriggerStore((s) => s.selectedTriggerId);
  const selectTrigger = useEditorTriggerStore((s) => s.selectTrigger);
  const removeTrigger = useEditorTriggerStore((s) => s.removeTrigger);
  const displayMode = useEditorTriggerStore((s) => s.displayMode);
  const setDisplayMode = useEditorTriggerStore((s) => s.setDisplayMode);
  const areaId = usePlayerStore((s) => s.currentAreaId);

  const areaTriggers = triggers.filter((t) => t.zoneId === areaId);
  const selected = triggers.find((t) => t.id === selectedTriggerId) ?? null;

  return (
    <div className="flex h-full gap-3 text-sm">
      <div className="flex w-56 shrink-0 flex-col">
        <TriggerPalettePanel onPlaced={(id) => selectTrigger(id)} />

        <div className="mt-2 mb-1 flex items-center gap-1">
          <span className="text-[10px] uppercase text-slate-500">Show</span>
          {DISPLAY_MODES.map((m) => (
            <button key={m.id} onClick={() => setDisplayMode(m.id)} className={`rounded px-1.5 py-0.5 text-[10px] ${displayMode === m.id ? 'bg-sky-600/40 text-sky-100' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>{m.label}</button>
          ))}
        </div>

        <p className="mb-1 text-[10px] text-slate-500">Area triggers · {areaTriggers.length}</p>
        <div className="flex-1 overflow-y-auto pr-1">
          {areaTriggers.map((t) => (
            <div key={t.id} className={`mb-0.5 flex w-full items-center gap-1.5 rounded px-2 py-1 text-xs ${selectedTriggerId === t.id ? 'bg-sky-600/30 text-sky-100' : 'text-slate-300 hover:bg-slate-800'}`}>
              <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: t.color ?? TRIGGER_COLOR[t.triggerType] }} />
              <button onClick={() => selectTrigger(t.id)} className="flex min-w-0 flex-1 items-center gap-1.5 text-left">
                <span className="flex-1 truncate">{t.displayName || t.triggerType}</span>
                <span className="truncate text-[9px] text-slate-500">{gateConfig(t).targetAreaId ?? t.encounterId ?? t.activityId ?? ''}</span>
              </button>
              <button onClick={() => { if (window.confirm(`Delete trigger "${t.displayName || t.triggerType}"?`)) removeTrigger(t.id); }} title="Delete trigger" className="shrink-0 rounded px-1 text-red-300 hover:bg-red-700/30">🗑</button>
            </div>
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
