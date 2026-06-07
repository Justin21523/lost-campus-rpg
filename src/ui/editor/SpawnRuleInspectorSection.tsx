import { Suspense, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import type { StatKey, YokaiRankByGame, YokaiRarityTier, YokaiTribe } from '../../types/yokai';
import type { YokaiSpawnBehaviorType, YokaiSpawnType, YokaiSpawnTimeCondition, YokaiSpawnWeatherCondition } from '../../types/worldContent';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { getYokaiModelProfile } from '../../data/yokaiModelProfiles';
import { computeStatsAtLevel } from '../../game/yokai/yokaiInstanceFactory';
import { useEditorYokaiStore } from '../../stores/editorYokaiStore';
import { useYokaiEditStore } from '../../stores/yokaiEditStore';
import { resolveModelAsset, useModelStudioStore } from '../../stores/modelStudioStore';

// Direct (no-Hub) config for a placed yokai spawn rule, shown in the Edit Mode inspector
// when a yokai is selected: behavior / level / animation + attributes + (collapsible)
// spawn conditions + per-model animation-track mapping.

const BEHAVIOR_LIST: { id: YokaiSpawnBehaviorType; label: string }[] = [
  { id: 'friendly', label: '🙂 Friendly' }, { id: 'neutral', label: '😐 Neutral' }, { id: 'hostile', label: '⚔ Battle' },
  { id: 'boss', label: '👑 Boss' }, { id: 'companion', label: '🤝 Companion' }, { id: 'questGiver', label: '❗ Quest' },
];
const MOTIONS = ['idle', 'walk', 'run', 'attack', 'happy', 'sad', 'sleep', 'special'];
const SITUATIONS = ['idle', 'walk', 'run', 'attack', 'hurt', 'special', 'happy', 'sad', 'sleep', 'victory', 'defeat'];
const SPAWN_TYPES: YokaiSpawnType[] = ['visible', 'hidden', 'random', 'quest', 'boss', 'event'];
const TIMES: YokaiSpawnTimeCondition[] = ['any', 'dawn', 'day', 'evening', 'night'];
const WEATHERS: YokaiSpawnWeatherCondition[] = ['any', 'clear', 'rain', 'fog'];
const STAT_ORDER: StatKey[] = ['hp', 'attack', 'defense', 'spirit', 'speed', 'luck', 'friendshipPower', 'explorationPower', 'bossPower', 'supportPower'];
const STAT_LABEL: Record<StatKey, string> = { hp: 'HP', attack: 'ATK', defense: 'DEF', spirit: 'SPR', speed: 'SPD', luck: 'LCK', friendshipPower: 'Frd', explorationPower: 'Exp', bossPower: 'Bos', supportPower: 'Sup' };
const RARITIES: YokaiRarityTier[] = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'hidden'];
const TRIBES: YokaiTribe[] = ['Brave', 'Tough', 'Mysterious', 'Charming', 'Heartful', 'Shady', 'Eerie', 'Slippery', 'Enma', 'Unknown'];
const RANKS: YokaiRankByGame[] = ['E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS', 'Z', 'ZZ', 'ZZZ', 'UZ', 'UUZ', 'UUUM', 'Unknown'];
const mTribe = (m: Record<string, YokaiTribe>): YokaiTribe => m.mainline ?? Object.values(m)[0] ?? 'Unknown';
const mRank = (m: Record<string, YokaiRankByGame>): YokaiRankByGame => m.mainline ?? Object.values(m)[0] ?? 'Unknown';
const inp = 'rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-100';

// Per-model situation → real GLB track mapping (via Model Studio clip override).
const AnimationMapping = ({ assetId, path }: { assetId: string; path: string }) => {
  const { animations } = useGLTF(path);
  const names = animations.map((a) => a.name);
  const overrides = useModelStudioStore((s) => s.overrides[assetId]);
  const setClip = useModelStudioStore((s) => s.setClip);
  const removeClip = useModelStudioStore((s) => s.removeClip);
  const clips = resolveModelAsset(assetId)?.clips ?? {};
  void overrides;
  if (names.length === 0) return <p className="text-[10px] text-slate-500">This model has no available animation tracks.</p>;
  return (
    <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
      {SITUATIONS.map((sit) => (
        <label key={sit} className="flex items-center gap-1 text-[10px] text-slate-400">
          <span className="w-10 shrink-0">{sit}</span>
          <select value={clips[sit] ?? ''} onChange={(e) => { const v = e.target.value; if (v === '') removeClip(assetId, sit); else setClip(assetId, sit, parseInt(v, 10)); }} className="flex-1 rounded bg-slate-800 px-1 py-0.5 text-[10px] text-slate-100">
            <option value="">(random)</option>
            {names.map((n, i) => <option key={`${n}-${i}`} value={i}>{i}:{n}</option>)}
          </select>
        </label>
      ))}
    </div>
  );
};

const Collapse = ({ title, children }: { title: string; children: React.ReactNode }) => {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between rounded bg-slate-800/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-300 hover:bg-slate-800">
        <span>{title}</span><span>{open ? '▾' : '▸'}</span>
      </button>
      {open && <div className="mt-1">{children}</div>}
    </div>
  );
};

export const SpawnRuleInspectorSection = ({ ruleId }: { ruleId: string }) => {
  const rule = useEditorYokaiStore((s) => s.rules.find((r) => r.id === ruleId));
  const updateRule = useEditorYokaiStore((s) => s.updateRule);
  const removeRule = useEditorYokaiStore((s) => s.removeRule);
  const setOverride = useYokaiEditStore((s) => s.setOverride);
  const overrides = useYokaiEditStore((s) => s.overrides);
  if (!rule) return null;
  void overrides;

  const def = getYokaiDefinition(rule.yokaiId);
  const isCombat = rule.behaviorType === 'hostile' || rule.behaviorType === 'boss';
  const lv1 = def ? computeStatsAtLevel(def, 1) : null;
  const lv50 = def ? computeStatsAtLevel(def, 50) : null;
  const setAttr = (patch: Parameters<typeof setOverride>[1]) => setOverride(rule.yokaiId, patch);
  const u = (patch: Partial<typeof rule>) => updateRule(rule.id, patch);

  const profile = def ? getYokaiModelProfile(def.modelProfileId) : undefined;
  const asset = profile?.modelAssetId ? resolveModelAsset(profile.modelAssetId) : undefined;
  const modelReady = profile?.modelStatus === 'ready' && !!asset;

  return (
    <div className="space-y-1.5 rounded bg-slate-900/50 p-1.5">
      <div className="flex items-center justify-between">
        <span className="truncate text-[11px] font-bold text-fuchsia-100">{def?.commonEnglishName ?? rule.yokaiId}</span>
        <button onClick={() => removeRule(rule.id)} className="rounded px-1 text-[11px] text-red-300 hover:bg-red-700/30">🗑</button>
      </div>

      <div className="grid grid-cols-3 gap-1">
        {BEHAVIOR_LIST.map((b) => (
          <button key={b.id} onClick={() => u({ behaviorType: b.id })} className={`rounded px-1 py-0.5 text-[10px] font-semibold ${rule.behaviorType === b.id ? 'bg-fuchsia-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>{b.label}</button>
        ))}
      </div>

      {isCombat ? (
        <label className="flex items-center gap-1.5 text-[11px] text-slate-400"><span className="w-12 shrink-0">Level</span>
          <input type="number" min={1} max={99} value={rule.level ?? 5} onChange={(e) => u({ level: parseInt(e.target.value, 10) || 1 })} className={`w-16 ${inp}`} />
        </label>
      ) : (
        <label className="flex items-center gap-1.5 text-[11px] text-slate-400"><span className="w-12 shrink-0">Anim</span>
          <select value={rule.animation ?? 'idle'} onChange={(e) => u({ animation: e.target.value })} className={`flex-1 ${inp}`}>{MOTIONS.map((m) => <option key={m} value={m}>{m}</option>)}</select>
        </label>
      )}

      {/* attributes */}
      {def && (
        <Collapse title="Stats">
          <div className="grid grid-cols-2 gap-1">
            <label className="col-span-2 flex items-center gap-1 text-[10px] text-slate-400"><span className="w-10 shrink-0">Name</span><input value={def.commonEnglishName} onChange={(e) => setAttr({ commonEnglishName: e.target.value })} className={`flex-1 ${inp}`} /></label>
            <label className="flex items-center gap-1 text-[10px] text-slate-400"><span className="w-10 shrink-0">Rarity</span><select value={def.rarityTier} onChange={(e) => setAttr({ rarityTier: e.target.value as YokaiRarityTier })} className={`flex-1 ${inp}`}>{RARITIES.map((r) => <option key={r} value={r}>{r}</option>)}</select></label>
            <label className="flex items-center gap-1 text-[10px] text-slate-400"><span className="w-10 shrink-0">Tribe</span><select value={mTribe(def.tribeByGame)} onChange={(e) => setAttr({ tribeMainline: e.target.value as YokaiTribe })} className={`flex-1 ${inp}`}>{TRIBES.map((t) => <option key={t} value={t}>{t}</option>)}</select></label>
            <label className="flex items-center gap-1 text-[10px] text-slate-400"><span className="w-10 shrink-0">Rank</span><select value={mRank(def.rankByGame)} onChange={(e) => setAttr({ rankMainline: e.target.value as YokaiRankByGame })} className={`flex-1 ${inp}`}>{RANKS.map((r) => <option key={r} value={r}>{r}</option>)}</select></label>
          </div>
          <div className="mt-1 grid grid-cols-2 gap-x-2 gap-y-0.5">
            {STAT_ORDER.map((k) => (
              <div key={k} className="flex items-center gap-1">
                <span className="w-8 shrink-0 text-[10px] font-semibold text-slate-300">{STAT_LABEL[k]}</span>
                <input type="number" value={def.baseStats[k]} onChange={(e) => { const n = Number(e.target.value); if (Number.isFinite(n)) setAttr({ baseStats: { [k]: n } }); }} className={`w-12 text-right ${inp}`} />
                <span className="text-[9px] tabular-nums text-slate-500">{lv1?.[k]}/{lv50?.[k]}</span>
              </div>
            ))}
          </div>
        </Collapse>
      )}

      {/* spawn conditions */}
      <Collapse title="Spawn conditions">
        <div className="grid grid-cols-2 gap-1 text-[10px] text-slate-400">
          <label className="flex items-center gap-1"><span className="w-10 shrink-0">Type</span><select value={rule.spawnType} onChange={(e) => u({ spawnType: e.target.value as YokaiSpawnType })} className={`flex-1 ${inp}`}>{SPAWN_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}</select></label>
          <label className="flex items-center gap-1"><span className="w-10 shrink-0">Lv≥</span><input type="number" min={1} value={rule.minPlayerLevel ?? 1} onChange={(e) => u({ minPlayerLevel: parseInt(e.target.value, 10) || 1 })} className={`flex-1 ${inp}`} /></label>
          <label className="flex items-center gap-1"><span className="w-10 shrink-0">Time</span><select value={rule.timeCondition} onChange={(e) => u({ timeCondition: e.target.value as YokaiSpawnTimeCondition })} className={`flex-1 ${inp}`}>{TIMES.map((t) => <option key={t} value={t}>{t}</option>)}</select></label>
          <label className="flex items-center gap-1"><span className="w-10 shrink-0">Weather</span><select value={rule.weatherCondition} onChange={(e) => u({ weatherCondition: e.target.value as YokaiSpawnWeatherCondition })} className={`flex-1 ${inp}`}>{WEATHERS.map((w) => <option key={w} value={w}>{w}</option>)}</select></label>
          <label className="col-span-2 flex items-center gap-1"><span className="w-10 shrink-0">Quest</span><input value={rule.requiredQuestId ?? ''} onChange={(e) => u({ requiredQuestId: e.target.value || undefined })} placeholder="requiredQuestId" className={`flex-1 ${inp}`} /></label>
          <label className="col-span-2 flex items-center gap-1"><span className="w-10 shrink-0">Flag</span><input value={rule.requiredWorldFlag ?? ''} onChange={(e) => u({ requiredWorldFlag: e.target.value || undefined })} placeholder="requiredWorldFlag" className={`flex-1 ${inp}`} /></label>
          <label className="col-span-2 flex items-center gap-1"><span className="w-10 shrink-0">Chance</span><input type="range" min={0} max={1} step={0.05} value={rule.spawnChance} onChange={(e) => u({ spawnChance: parseFloat(e.target.value) })} className="flex-1 accent-fuchsia-500" /><span className="w-8 text-right">{Math.round(rule.spawnChance * 100)}%</span></label>
        </div>
      </Collapse>

      {/* animation track mapping (per model) */}
      <Collapse title="Animation track mapping">
        {modelReady && asset ? (
          <Suspense fallback={<p className="text-[10px] text-slate-500">Loading animations…</p>}>
            <AnimationMapping assetId={profile!.modelAssetId!} path={asset.path} />
          </Suspense>
        ) : <p className="text-[10px] text-slate-500">Model not ready (stub).</p>}
      </Collapse>
    </div>
  );
};
