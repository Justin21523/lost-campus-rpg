import { Suspense, useMemo, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import type { StatKey, YokaiRankByGame, YokaiRarityTier, YokaiTribe } from '../types/yokai';
import type { AddedYokai, AddedYokaiBehavior } from '../game/edit/sceneEditMerge';
import { getYokaiDefinition } from '../data/yokaiDefinitions';
import { getYokaiModelProfile } from '../data/yokaiModelProfiles';
import { resolveModelAsset, useModelStudioStore } from '../stores/modelStudioStore';
import { useSceneEditStore } from '../stores/sceneEditStore';
import { useYokaiEditStore } from '../stores/yokaiEditStore';
import { usePlayerStore } from '../stores/playerStore';
import { computeStatsAtLevel } from '../game/yokai/yokaiInstanceFactory';

// Phase C — center-top panel for configuring the yokai you place in Edit Mode: behavior
// (observe/interact/battle/boss), encounter level, the model's real animation track, and
// the yokai's attributes (baseStats — via the Phase B yokai-edit override layer, so the
// change applies everywhere this yokai appears). Replaces the cramped palette/inspector UI.

const YOKAI_BEHAVIORS: { id: AddedYokaiBehavior; label: string }[] = [
  { id: 'observe', label: '👁 Observe' },
  { id: 'interact', label: '💬 Interact' },
  { id: 'battle', label: '⚔ Battle' },
  { id: 'boss', label: '👑 Boss' },
];
const MOTION_OPTIONS = ['idle', 'walk', 'run', 'attack', 'happy', 'sad', 'sleep', 'special'];
const STAT_ORDER: StatKey[] = ['hp', 'attack', 'defense', 'spirit', 'speed', 'luck', 'friendshipPower', 'explorationPower', 'bossPower', 'supportPower'];
const STAT_LABEL: Record<StatKey, string> = {
  hp: 'HP', attack: 'ATK', defense: 'DEF', spirit: 'SPR', speed: 'SPD', luck: 'LCK',
  friendshipPower: 'Friend', explorationPower: 'Explore', bossPower: 'Boss', supportPower: 'Support',
};
const RARITIES: YokaiRarityTier[] = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'hidden'];
const TRIBES: YokaiTribe[] = ['Brave', 'Tough', 'Mysterious', 'Charming', 'Heartful', 'Shady', 'Eerie', 'Slippery', 'Enma', 'Unknown'];
const RANKS: YokaiRankByGame[] = ['E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS', 'Z', 'ZZ', 'ZZZ', 'UZ', 'UUZ', 'UUUM', 'Unknown'];
// Situation categories that map to a model's animation tracks (battle/field/etc.).
const SITUATIONS = ['idle', 'walk', 'run', 'attack', 'hurt', 'special', 'happy', 'sad', 'sleep', 'victory', 'defeat'];
const mainlineTribe = (m: Record<string, YokaiTribe>): YokaiTribe => m.mainline ?? Object.values(m)[0] ?? 'Unknown';
const mainlineRank = (m: Record<string, YokaiRankByGame>): YokaiRankByGame => m.mainline ?? Object.values(m)[0] ?? 'Unknown';

const GenericMotionSelect = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
  <select value={value} onChange={(e) => onChange(e.target.value)} className="flex-1 rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-100">
    {MOTION_OPTIONS.map((mo) => <option key={mo} value={mo}>{mo}</option>)}
  </select>
);

// Lists the model's REAL animation tracks (clip names differ per model).
const TrackSelect = ({ path, value, onChange }: { path: string; value: string; onChange: (v: string) => void }) => {
  const { animations } = useGLTF(path);
  const names = animations.map((a) => a.name).filter(Boolean);
  if (names.length === 0) return <GenericMotionSelect value={value} onChange={onChange} />;
  const known = names.includes(value);
  return (
    <select value={known ? value : ''} onChange={(e) => onChange(e.target.value)} className="flex-1 rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-100">
      {!known && <option value="">(default/random)</option>}
      {names.map((n, i) => <option key={`${n}-${i}`} value={n}>{i}: {n}</option>)}
    </select>
  );
};

// Complex animation mapping: assign each SITUATION (idle/walk/attack/…) to one of the
// model's real tracks. Stored per-model via the Model Studio clip override, so it drives
// the right clip in every context (field/battle). Shared by all yokai using this model.
const AnimationMapping = ({ assetId, path }: { assetId: string; path: string }) => {
  const { animations } = useGLTF(path);
  const names = animations.map((a) => a.name);
  const overrides = useModelStudioStore((s) => s.overrides[assetId]); // re-render on change
  const setClip = useModelStudioStore((s) => s.setClip);
  const removeClip = useModelStudioStore((s) => s.removeClip);
  const clips = resolveModelAsset(assetId)?.clips ?? {};
  void overrides;
  if (names.length === 0) return <p className="text-[10px] text-slate-500">This model has no available animation tracks.</p>;
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-1">
      {SITUATIONS.map((sit) => {
        const cur = clips[sit];
        return (
          <label key={sit} className="flex items-center gap-1 text-[10px] text-slate-400">
            <span className="w-12 shrink-0">{sit}</span>
            <select
              value={cur ?? ''}
              onChange={(e) => { const v = e.target.value; if (v === '') removeClip(assetId, sit); else setClip(assetId, sit, parseInt(v, 10)); }}
              className="flex-1 rounded bg-slate-800 px-1 py-0.5 text-[10px] text-slate-100"
            >
              <option value="">(random/unset)</option>
              {names.map((n, i) => <option key={`${n}-${i}`} value={i}>{i}: {n}</option>)}
            </select>
          </label>
        );
      })}
    </div>
  );
};

const YokaiEditor = ({ y }: { y: AddedYokai }) => {
  const setBehavior = useSceneEditStore((s) => s.setYokaiBehavior);
  const setLevel = useSceneEditStore((s) => s.setYokaiLevel);
  const setAnimation = useSceneEditStore((s) => s.setYokaiAnimation);
  const removeYokai = useSceneEditStore((s) => s.removeYokai);
  const setOverride = useYokaiEditStore((s) => s.setOverride);
  // Subscribe so attribute edits re-render the previews/inputs.
  const overrides = useYokaiEditStore((s) => s.overrides);

  const def = useMemo(() => getYokaiDefinition(y.yokaiId), [y.yokaiId, overrides]); // eslint-disable-line react-hooks/exhaustive-deps
  const name = def?.commonEnglishName ?? y.yokaiId;
  const isCombat = y.behavior === 'battle' || y.behavior === 'boss';
  const profile = def ? getYokaiModelProfile(def.modelProfileId) : undefined;
  const asset = profile?.modelAssetId ? resolveModelAsset(profile.modelAssetId) : undefined;
  const ready = profile?.modelStatus === 'ready' && !!asset;

  const lv1 = def ? computeStatsAtLevel(def, 1) : null;
  const lv50 = def ? computeStatsAtLevel(def, 50) : null;

  return (
    <div className="space-y-2 rounded-lg bg-slate-900/60 p-2">
      <div className="flex items-center gap-2">
        <span className="flex-1 truncate text-sm font-bold text-fuchsia-100">{name}</span>
        <button onClick={() => removeYokai(y.id)} title="Remove" className="rounded px-1.5 text-xs text-red-300 hover:bg-red-700/30">🗑 Remove</button>
      </div>

      {/* Behavior */}
      <div className="grid grid-cols-4 gap-1">
        {YOKAI_BEHAVIORS.map((b) => (
          <button key={b.id} onClick={() => setBehavior(y.id, b.id)} className={`rounded px-1.5 py-1 text-[11px] font-semibold ${y.behavior === b.id ? 'bg-fuchsia-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>{b.label}</button>
        ))}
      </div>

      {/* Level (combat) or Animation track (non-combat) */}
      {isCombat ? (
        <label className="flex items-center gap-2 text-xs text-slate-400">
          <span className="w-14 shrink-0">Encounter Lv</span>
          <input type="number" min={1} max={99} value={y.level ?? 5} onChange={(e) => setLevel(y.id, parseInt(e.target.value, 10) || 1)} className="w-20 rounded bg-slate-800 px-1.5 py-0.5 text-right text-slate-100" />
        </label>
      ) : (
        <label className="flex items-center gap-2 text-xs text-slate-400">
          <span className="w-14 shrink-0">Anim track</span>
          {ready && asset ? (
            <Suspense fallback={<GenericMotionSelect value={y.animation ?? ''} onChange={(v) => setAnimation(y.id, v)} />}>
              <TrackSelect path={asset.path} value={y.animation ?? ''} onChange={(v) => setAnimation(y.id, v)} />
            </Suspense>
          ) : (
            <GenericMotionSelect value={y.animation ?? 'idle'} onChange={(v) => setAnimation(y.id, v)} />
          )}
        </label>
      )}

      {/* Complex animation: map each situation to one of the model's real tracks. */}
      {ready && asset && (
        <div>
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">Animation mapping (situation → track)</div>
          <Suspense fallback={<p className="text-[10px] text-slate-500">Loading model animations…</p>}>
            <AnimationMapping assetId={profile!.modelAssetId!} path={asset.path} />
          </Suspense>
        </div>
      )}

      {/* Attributes — name / rarity / tribe / rank + baseStats (via the override layer). */}
      {def && (
        <div>
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">Stats</div>
          <div className="mb-1.5 grid grid-cols-2 gap-1.5">
            <label className="col-span-2 flex items-center gap-1.5 text-[11px] text-slate-400">
              <span className="w-12 shrink-0">Name</span>
              <input value={def.commonEnglishName} onChange={(e) => setOverride(y.yokaiId, { commonEnglishName: e.target.value })} className="flex-1 rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-100" />
            </label>
            <label className="flex items-center gap-1 text-[11px] text-slate-400">
              <span className="w-10 shrink-0">Rarity</span>
              <select value={def.rarityTier} onChange={(e) => setOverride(y.yokaiId, { rarityTier: e.target.value as YokaiRarityTier })} className="flex-1 rounded bg-slate-800 px-1 py-0.5 text-[11px] text-slate-100">
                {RARITIES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-1 text-[11px] text-slate-400">
              <span className="w-10 shrink-0">Tribe</span>
              <select value={mainlineTribe(def.tribeByGame)} onChange={(e) => setOverride(y.yokaiId, { tribeMainline: e.target.value as YokaiTribe })} className="flex-1 rounded bg-slate-800 px-1 py-0.5 text-[11px] text-slate-100">
                {TRIBES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-1 text-[11px] text-slate-400">
              <span className="w-10 shrink-0">Rank</span>
              <select value={mainlineRank(def.rankByGame)} onChange={(e) => setOverride(y.yokaiId, { rankMainline: e.target.value as YokaiRankByGame })} className="flex-1 rounded bg-slate-800 px-1 py-0.5 text-[11px] text-slate-100">
                {RANKS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </label>
          </div>
          <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">baseStats · Lv1 / Lv50 at right</div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1">
            {STAT_ORDER.map((k) => (
              <div key={k} className="flex items-center gap-1.5">
                <span className="w-12 shrink-0 text-[11px] font-semibold text-slate-300">{STAT_LABEL[k]}</span>
                <input
                  type="number"
                  value={def.baseStats[k]}
                  onChange={(e) => { const n = Number(e.target.value); if (Number.isFinite(n)) setOverride(y.yokaiId, { baseStats: { [k]: n } }); }}
                  className="w-16 rounded bg-slate-800 px-1.5 py-0.5 text-right text-[11px] text-slate-100"
                />
                <span className="text-[10px] tabular-nums text-slate-500">{lv1?.[k]}/{lv50?.[k]}</span>
              </div>
            ))}
          </div>
          <p className="mt-1 text-[10px] text-slate-500">Stat changes apply to every instance of this yokai (reset/bake in ⚙ Hub → 👾 Yokai).</p>
        </div>
      )}
    </div>
  );
};

export const PlacedYokaiPanel = () => {
  const addedYokai = useSceneEditStore((s) => s.addedYokai);
  const areaId = usePlayerStore((s) => s.currentAreaId);
  const [collapsed, setCollapsed] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const placed = useMemo(() => addedYokai.filter((y) => y.areaId === areaId), [addedYokai, areaId]);
  if (placed.length === 0) return null;

  const activeId = openId && placed.some((y) => y.id === openId) ? openId : placed[0].id;
  const active = placed.find((y) => y.id === activeId)!;

  return (
    <div className="pointer-events-auto absolute left-1/2 top-14 z-[72] w-[30rem] max-w-[92vw] -translate-x-1/2 rounded-xl border border-fuchsia-700/50 bg-slate-950/95 p-2.5 text-slate-200 shadow-2xl backdrop-blur-sm">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-sm font-bold text-fuchsia-100">🎛 Placed Yokai Settings · {placed.length}</span>
        <button onClick={() => setCollapsed((c) => !c)} className="rounded px-1.5 text-xs text-slate-400 hover:bg-slate-800">{collapsed ? '▸' : '▾'}</button>
      </div>
      {!collapsed && (
        <>
          {placed.length > 1 && (
            <div className="mb-2 flex flex-wrap gap-1">
              {placed.map((y) => {
                const nm = getYokaiDefinition(y.yokaiId)?.commonEnglishName ?? y.yokaiId;
                return (
                  <button key={y.id} onClick={() => setOpenId(y.id)} className={`rounded px-2 py-0.5 text-[11px] ${y.id === activeId ? 'bg-fuchsia-600/40 text-fuchsia-100' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`} title={nm}>{nm}</button>
                );
              })}
            </div>
          )}
          <div className="max-h-[60vh] overflow-y-auto pr-1">
            <YokaiEditor y={active} />
          </div>
        </>
      )}
    </div>
  );
};
