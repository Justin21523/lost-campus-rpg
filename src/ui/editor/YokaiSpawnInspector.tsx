import { useState } from 'react';
import type { EditorYokaiSpawnRule } from '../../types/editorYokai';
import type { YokaiSpawnBehaviorType, YokaiSpawnType, YokaiSpawnTimeCondition, YokaiSpawnWeatherCondition } from '../../types/worldContent';
import { YOKAI_DEFINITIONS, getYokaiDefinition } from '../../data/yokaiDefinitions';
import { getYokaiModelProfile } from '../../data/yokaiModelProfiles';
import { modelAnimationNames } from '../../data/yokaiModelAssets';
import { YOKAI_FRIENDSHIP_PROFILES } from '../../data/yokaiFriendshipProfiles';
import { useEditorYokaiStore } from '../../stores/editorYokaiStore';
import { useUiStore } from '../../stores/uiStore';
import { evaluateSpawnRule } from '../../game/yokai/evaluateSpawnRule';
import { startEncounterBattle, startPlacedBossBattle } from '../../game/battle/startEncounterBattle';

const SPAWN_TYPES: YokaiSpawnType[] = ['visible', 'hidden', 'random', 'quest', 'boss', 'event'];
const BEHAVIORS: YokaiSpawnBehaviorType[] = ['friendly', 'neutral', 'hostile', 'boss', 'companion', 'questGiver'];
const TIMES: YokaiSpawnTimeCondition[] = ['any', 'dawn', 'day', 'evening', 'night'];
const WEATHERS: YokaiSpawnWeatherCondition[] = ['any', 'clear', 'rain', 'fog'];

const inp = 'w-full rounded bg-slate-800 px-2 py-1 text-xs text-slate-100';
const lbl = 'text-[10px] font-semibold uppercase tracking-wide text-slate-400';
const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="flex flex-col gap-0.5"><span className={lbl}>{label}</span>{children}</label>
);

export const YokaiSpawnInspector = ({ rule }: { rule: EditorYokaiSpawnRule }) => {
  const updateRule = useEditorYokaiStore((s) => s.updateRule);
  const removeRule = useEditorYokaiStore((s) => s.removeRule);
  const moveToFocus = useEditorYokaiStore((s) => s.moveToFocus);
  const closeHub = useUiStore((s) => s.toggleEditorHub);
  const [msg, setMsg] = useState<string | null>(null);

  const set = (patch: Partial<EditorYokaiSpawnRule>) => updateRule(rule.id, patch);
  const isCombat = rule.behaviorType === 'hostile' || rule.behaviorType === 'boss';
  const ev = evaluateSpawnRule(rule);

  const testSpawn = () => {
    if (isCombat) {
      closeHub();
      if (rule.behaviorType === 'boss') startPlacedBossBattle(rule.encounterId || rule.yokaiId, rule.level);
      else startEncounterBattle(rule.encounterId || rule.yokaiId, { level: rule.level });
    } else {
      setMsg('Non-battle behavior: appears as a placeholder in play (walk up to interact).');
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="truncate text-sm font-bold text-fuchsia-100">{rule.name || rule.yokaiId}</h3>
        <button onClick={() => removeRule(rule.id)} className="rounded border border-red-700/50 bg-red-700/15 px-2 py-1 text-xs text-red-200 hover:bg-red-700/25">🗑 Remove</button>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Field label="yokaiId">
          <select value={rule.yokaiId} onChange={(e) => set({ yokaiId: e.target.value, name: YOKAI_DEFINITIONS.find((y) => y.id === e.target.value)?.commonEnglishName ?? e.target.value })} className={inp}>
            {YOKAI_DEFINITIONS.map((y) => <option key={y.id} value={y.id}>{y.commonEnglishName}</option>)}
          </select>
        </Field>
        <Field label="zoneId"><input value={rule.zoneId} disabled className={`${inp} opacity-60`} /></Field>
        <Field label="spawnType">
          <select value={rule.spawnType} onChange={(e) => set({ spawnType: e.target.value as YokaiSpawnType })} className={inp}>
            {SPAWN_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="behaviorType">
          <select value={rule.behaviorType} onChange={(e) => set({ behaviorType: e.target.value as YokaiSpawnBehaviorType })} className={inp}>
            {BEHAVIORS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </Field>
        <Field label="minPlayerLevel"><input type="number" min={1} value={rule.minPlayerLevel ?? 1} onChange={(e) => set({ minPlayerLevel: parseInt(e.target.value, 10) || 1 })} className={inp} /></Field>
        <Field label="spawnChance"><input type="range" min={0} max={1} step={0.05} value={rule.spawnChance} onChange={(e) => set({ spawnChance: parseFloat(e.target.value) })} className="w-full accent-fuchsia-500" /><span className="text-[10px] text-slate-500">{Math.round(rule.spawnChance * 100)}%</span></Field>
        <Field label="requiredQuestId"><input value={rule.requiredQuestId ?? ''} onChange={(e) => set({ requiredQuestId: e.target.value || undefined })} className={inp} /></Field>
        <Field label="requiredWorldFlag"><input value={rule.requiredWorldFlag ?? ''} onChange={(e) => set({ requiredWorldFlag: e.target.value || undefined })} className={inp} /></Field>
        <Field label="timeCondition">
          <select value={rule.timeCondition} onChange={(e) => set({ timeCondition: e.target.value as YokaiSpawnTimeCondition })} className={inp}>
            {TIMES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="weatherCondition">
          <select value={rule.weatherCondition} onChange={(e) => set({ weatherCondition: e.target.value as YokaiSpawnWeatherCondition })} className={inp}>
            {WEATHERS.map((w) => <option key={w} value={w}>{w}</option>)}
          </select>
        </Field>
        <Field label="maxActiveCount"><input type="number" min={1} value={rule.maxActiveCount} onChange={(e) => set({ maxActiveCount: parseInt(e.target.value, 10) || 1 })} className={inp} /></Field>
        <Field label="encounterId"><input value={rule.encounterId ?? ''} onChange={(e) => set({ encounterId: e.target.value || undefined })} placeholder="(defaults to yokaiId)" className={inp} /></Field>
        <Field label="friendshipProfileId">
          <select value={rule.friendshipProfileId ?? ''} onChange={(e) => set({ friendshipProfileId: e.target.value || undefined })} className={inp}>
            <option value="">(none)</option>
            {YOKAI_FRIENDSHIP_PROFILES.map((p) => <option key={p.id} value={p.id}>{p.id}</option>)}
          </select>
        </Field>
        <Field label="interactionLabel"><input value={rule.interactionLabel ?? ''} onChange={(e) => set({ interactionLabel: e.target.value })} className={inp} /></Field>
        {isCombat
          ? <Field label="level"><input type="number" min={1} max={99} value={rule.level ?? 5} onChange={(e) => set({ level: parseInt(e.target.value, 10) || 1 })} className={inp} /></Field>
          : <Field label="animation"><select value={rule.animation ?? 'idle'} onChange={(e) => set({ animation: e.target.value })} className={inp}>{modelAnimationNames(getYokaiModelProfile(getYokaiDefinition(rule.yokaiId)?.modelProfileId ?? '')?.modelAssetId).map((an) => <option key={an} value={an}>{an}</option>)}</select></Field>}
        <Field label="color"><input type="color" value={rule.color} onChange={(e) => set({ color: e.target.value })} className="h-7 w-full rounded bg-slate-800" /></Field>
      </div>

      {/* position */}
      <div className="flex items-end gap-1.5">
        {(['x', 'y', 'z'] as const).map((axis, i) => (
          <Field key={axis} label={`pos ${axis}`}>
            <input type="number" step={0.5} value={rule.position[i]} onChange={(e) => { const p = [...rule.position] as [number, number, number]; p[i] = parseFloat(e.target.value) || 0; set({ position: p }); }} className={inp} />
          </Field>
        ))}
        <button onClick={() => moveToFocus(rule.id)} title="Move to camera focus" className="mb-0.5 shrink-0 rounded border border-slate-600 bg-slate-800/70 px-2 py-1 text-xs hover:bg-slate-700">📍</button>
      </div>

      {/* preview + test */}
      <div className="flex items-center gap-2 rounded bg-slate-900/60 px-2 py-1.5 text-[11px]">
        <span className={ev.active ? 'text-emerald-300' : 'text-amber-300'}>{ev.active ? '✓ Spawns now' : `✗ ${ev.reasons.join(', ')}`}</span>
        <button onClick={testSpawn} className="ml-auto rounded border border-violet-600/50 bg-violet-600/25 px-2 py-1 font-semibold text-violet-100 hover:bg-violet-600/35">▶ Test spawn</button>
      </div>
      {msg && <p className="rounded bg-slate-900/60 px-2 py-1 text-[11px] text-slate-300">{msg}</p>}
    </div>
  );
};
