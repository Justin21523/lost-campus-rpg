import { useState } from 'react';
import { useEditorPoliCharacterStore, getMergedPoliCharacter, type CharacterOverride } from '../../stores/editorPoliCharacterStore';
import { CORE_TEAM } from '../../data/characters/coreTeam';
import { ABILITY_TYPES, type AbilityType } from '../../types/ability';
import { SOURCE_CONFIDENCES } from '../../types/sourceConfidence';
import { Field, inp, Check, useAreaOptions } from './editorShared';
import { IdSelect } from './idPickers';
import { ModelPicker } from './ModelPicker';

// 🦸 Characters — edit the roster (CORE_TEAM ⊕ overrides): name / colour / home area / models / ability tuning.
// Edits are stored as per-id overrides (localStorage); ↺ clears a character's overrides back to the seed.
export const PoliCharacterEditorTab = () => {
  const overrides = useEditorPoliCharacterStore((s) => s.overrides);
  const st = useEditorPoliCharacterStore.getState();
  const areaOptions = useAreaOptions();
  const [selId, setSelId] = useState<string>(CORE_TEAM[0]?.id ?? '');
  const base = CORE_TEAM.find((c) => c.id === selId);
  const c = base ? getMergedPoliCharacter(base) : undefined;
  const set = (patch: Partial<CharacterOverride>) => { if (c) st.setOverride(c.id, patch); };

  return (
    <div className="space-y-3 text-xs">
      <div className="flex flex-wrap gap-1">
        {CORE_TEAM.map((b) => {
          const merged = getMergedPoliCharacter(b);
          return <button key={b.id} onClick={() => setSelId(b.id)} className={`rounded px-2 py-1 text-[11px] ${selId === b.id ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>{merged.name}</button>;
        })}
      </div>

      {c && (
        <div className="space-y-1.5 rounded-lg border border-slate-700/60 bg-slate-900/40 p-2">
          <div className="flex items-center gap-2">
            <input type="color" value={c.color} onChange={(e) => set({ color: e.target.value })} className="h-6 w-8 rounded border-0 bg-transparent" />
            <input value={c.name} readOnly className={inp + ' flex-1 opacity-70'} title="base name (edit the seed to rename)" />
            {overrides[c.id] && <button onClick={() => st.clearOverride(c.id)} className="rounded bg-slate-700 px-2 py-1 text-[10px] text-slate-100 hover:bg-slate-600" title="reset overrides">↺</button>}
          </div>
          <Field label="name (zh-TW)"><input value={c.nameZhTW} onChange={(e) => set({ nameZhTW: e.target.value })} className={inp} /></Field>
          <Field label="description"><textarea value={c.description} onChange={(e) => set({ description: e.target.value })} rows={2} className={inp} /></Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="home area"><IdSelect value={c.homeAreaId} onChange={(v) => set({ homeAreaId: v ?? c.homeAreaId })} options={areaOptions} placeholder="(area)" /></Field>
            <Field label="source confidence"><select value={c.sourceConfidence} className={inp} disabled>{SOURCE_CONFIDENCES.map((s) => <option key={s} value={s}>{s}</option>)}</select></Field>
          </div>
          <Check label="can fly" checked={!!c.canFly} onChange={(v) => set({ canFly: v })} />

          <div className="grid grid-cols-2 gap-2">
            <Field label="robot/humanoid model"><ModelPicker value={c.modelRobotPath} onChange={(v) => set({ modelRobotPath: v })} noneLabel="(capsule)" /></Field>
            <Field label="vehicle model"><ModelPicker value={c.modelVehiclePath} onChange={(v) => set({ modelVehiclePath: v })} noneLabel="(none)" /></Field>
          </div>

          <div className="border-t border-slate-700/60 pt-2">
            <span className="text-[10px] font-semibold text-slate-400">Ability (Q)</span>
            <div className="mt-1 grid grid-cols-2 gap-2">
              <Field label="ability name"><input value={c.abilityName ?? ''} onChange={(e) => set({ abilityName: e.target.value || undefined })} className={inp} /></Field>
              <Field label="ability type"><select value={c.abilityType ?? ''} onChange={(e) => set({ abilityType: (e.target.value || undefined) as AbilityType | undefined })} className={inp}><option value="">(none)</option>{ABILITY_TYPES.map((a) => <option key={a} value={a}>{a}</option>)}</select></Field>
              <Field label="radius"><input type="number" value={c.abilityRadius ?? 0} onChange={(e) => set({ abilityRadius: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
              <Field label="duration (s)"><input type="number" step={0.5} value={c.abilityDuration ?? 0} onChange={(e) => set({ abilityDuration: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
              <Field label="strength"><input type="number" step={0.1} value={c.abilityStrength ?? 0} onChange={(e) => set({ abilityStrength: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
              <Field label="cooldown (s)"><input type="number" step={0.5} value={c.abilityCooldownSec ?? 0} onChange={(e) => set({ abilityCooldownSec: parseFloat(e.target.value) || 0 })} className={inp} /></Field>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
