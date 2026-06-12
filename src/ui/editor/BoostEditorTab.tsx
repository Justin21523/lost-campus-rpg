import { useEditorBoostStore } from '../../stores/editorBoostStore';
import { Field, inp, lbl, Check } from './editorShared';

// ⭐ Boost — config for the boost meter + super-boost (consumed by the boost runtime, Phase 5c). Data only.
export const BoostEditorTab = () => {
  const cfg = useEditorBoostStore();
  return (
    <div className="space-y-3 text-xs">
      <span className={lbl}>⭐ Boost / super-boost config</span>
      <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
        <Field label="meter max"><input type="number" value={cfg.meterMax} onChange={(e) => cfg.set({ meterMax: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
        <Field label="super speed ×"><input type="number" step={0.1} value={cfg.superSpeedMult} onChange={(e) => cfg.set({ superSpeedMult: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
        <Field label="super duration (s)"><input type="number" step={0.5} value={cfg.superDurationSec} onChange={(e) => cfg.set({ superDurationSec: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
        <Field label="pickup value"><input type="number" value={cfg.pickupValue} onChange={(e) => cfg.set({ pickupValue: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
        <Field label="pickup count"><input type="number" value={cfg.pickupCount} onChange={(e) => cfg.set({ pickupCount: parseInt(e.target.value) || 0 })} className={inp} /></Field>
        <Field label="pickup spread"><input type="number" value={cfg.pickupSpread} onChange={(e) => cfg.set({ pickupSpread: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
      </div>
      <Check label="super mode also forces flight" checked={cfg.superFlies} onChange={(v) => cfg.set({ superFlies: v })} />
    </div>
  );
};
