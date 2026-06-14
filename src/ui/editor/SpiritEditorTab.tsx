import { Suspense, useMemo, useState } from 'react';
import { useGLTF } from '@react-three/drei';
import type { StatKey, SpiritElement, SpiritRankByGame, SpiritRarityTier, SpiritRole, SpiritTribe } from '../../types/spirit';
import { SPIRIT_DEFINITIONS, getSpiritDefinition } from '../../data/spiritDefinitions';
import { SPIRIT_GROWTH_PROFILES } from '../../data/spiritGrowthProfiles';
import { SPIRIT_MODEL_PROFILES, getSpiritModelProfile } from '../../data/spiritModelProfiles';
import { SPIRIT_SKILL_DEFINITIONS } from '../../data/spiritSkills';
import { SPIRIT_PASSIVE_ABILITIES } from '../../data/spiritPassives';
import { computeStatsAtLevel } from '../../game/spirit/spiritInstanceFactory';
import { startEncounterBattle } from '../../game/battle/startEncounterBattle';
import { useUiStore } from '../../stores/uiStore';
import { useSpiritEditStore, buildOverridesFile } from '../../stores/spiritEditStore';
import { useGeneratedSpiritStore } from '../../stores/generatedSpiritStore';
import { resolveModelAsset, useModelStudioStore } from '../../stores/modelStudioStore';
import { createCustomSpirit } from '../../game/editor/createCustomSpirit';

// Animation situations that map to a model's real GLB tracks (per-model via Model Studio).
const SITUATIONS = ['idle', 'walk', 'run', 'attack', 'hurt', 'special', 'happy', 'sad', 'sleep', 'victory', 'defeat'];

// Lists a model's real animation tracks and maps each SITUATION → a track index.
const AnimationMapping = ({ assetId, path }: { assetId: string; path: string }) => {
  const { animations } = useGLTF(path);
  const names = animations.map((a) => a.name);
  const overrides = useModelStudioStore((s) => s.overrides[assetId]); // re-render on change
  const setClip = useModelStudioStore((s) => s.setClip);
  const removeClip = useModelStudioStore((s) => s.removeClip);
  const clips = resolveModelAsset(assetId)?.clips ?? {};
  void overrides;
  if (names.length === 0) return <p className="text-[11px] text-slate-500">This model has no available animation tracks.</p>;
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


const STAT_ORDER: StatKey[] = [
  'hp', 'attack', 'defense', 'spirit', 'speed', 'luck',
  'friendshipPower', 'explorationPower', 'bossPower', 'supportPower',
];
const STAT_LABEL: Record<StatKey, string> = {
  hp: 'HP', attack: 'ATK', defense: 'DEF', spirit: 'SPR', speed: 'SPD', luck: 'LCK',
  friendshipPower: 'Friend', explorationPower: 'Explore', bossPower: 'Boss', supportPower: 'Support',
};
const TRIBES: SpiritTribe[] = ['Brave', 'Tough', 'Mysterious', 'Charming', 'Heartful', 'Shady', 'Eerie', 'Slippery', 'Enma', 'Unknown'];
const RANKS: SpiritRankByGame[] = ['E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS', 'Z', 'ZZ', 'ZZZ', 'UZ', 'UUZ', 'UUUM', 'Unknown'];
const RARITIES: SpiritRarityTier[] = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'hidden'];
const ELEMENTS: SpiritElement[] = ['fire', 'water', 'thunder', 'ice', 'nature', 'light', 'shadow', 'royal', 'neutral'];
const ROLES: SpiritRole[] = [
  'attacker', 'tank', 'healer', 'buffer', 'debuffer', 'controller', 'explorer',
  'scout', 'collector', 'guardian', 'bossKiller', 'support', 'questSpecialist',
];

const mainlineTribe = (m: Record<string, SpiritTribe>): SpiritTribe => m.mainline ?? Object.values(m)[0] ?? 'Unknown';
const mainlineRank = (m: Record<string, SpiritRankByGame>): SpiritRankByGame => m.mainline ?? Object.values(m)[0] ?? 'Unknown';

function saveToFile(): void {
  const text = buildOverridesFile();
  try { void navigator.clipboard?.writeText(text); } catch { /* ignore */ }
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'spiritEditOverrides.ts';
  a.click();
  URL.revokeObjectURL(url);
}

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="flex flex-col gap-1">
    <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{label}</span>
    {children}
  </label>
);
const sel = 'rounded bg-slate-800 px-2 py-1 text-xs text-slate-100 border border-slate-700';

export const SpiritEditorTab = () => {
  const overrides = useSpiritEditStore((s) => s.overrides);
  const setOverride = useSpiritEditStore((s) => s.setOverride);
  const resetSpirit = useSpiritEditStore((s) => s.resetSpirit);
  const resetAll = useSpiritEditStore((s) => s.resetAll);
  const closeHub = useUiStore((s) => s.toggleEditorHub);
  const generatedDefs = useGeneratedSpiritStore((s) => s.definitions);

  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(SPIRIT_DEFINITIONS[0]?.id ?? '');
  const [msg, setMsg] = useState<string | null>(null);

  const allSpirit = useMemo(() => [...SPIRIT_DEFINITIONS, ...Object.values(generatedDefs)], [generatedDefs]);
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allSpirit.filter((y) =>
      !q ||
      y.id.toLowerCase().includes(q) ||
      y.commonEnglishName.toLowerCase().includes(q) ||
      y.chineseNameTW.toLowerCase().includes(q) ||
      y.romajiName.toLowerCase().includes(q),
    );
  }, [query, allSpirit]);
  const isCustom = !!generatedDefs[selectedId];

  // Merged definition reflects baked ⊕ live edits. getSpiritDefinition reads the override store
  // via getState(), so `overrides` is a real (if implicit) dependency — recompute when it changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const def = useMemo(() => getSpiritDefinition(selectedId), [selectedId, overrides]);
  const ov = overrides[selectedId];

  const lv1 = def ? computeStatsAtLevel(def, 1) : null;
  const lv50 = def ? computeStatsAtLevel(def, 50) : null;

  const testBattle = () => {
    closeHub();
    const ok = startEncounterBattle(selectedId);
    if (!ok) setMsg('Cannot start (a battle may be in progress).');
  };

  return (
    <div className="flex h-full gap-3">
      {/* left: spirit list */}
      <div className="flex w-52 shrink-0 flex-col">
        <button
          onClick={() => { const id = createCustomSpirit(); setSelectedId(id); setMsg('Custom spirit added — you can edit all its stats.'); }}
          className="mb-1.5 rounded-md border border-emerald-700/50 bg-emerald-700/20 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-700/30"
        >➕ New Spirit</button>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search spirit…"
          className="mb-2 rounded bg-slate-800 px-2 py-1.5 text-xs text-slate-100 border border-slate-700"
        />
        <div className="flex-1 overflow-y-auto pr-1">
          {list.map((y) => {
            const edited = !!overrides[y.id];
            return (
              <button
                key={y.id}
                onClick={() => setSelectedId(y.id)}
                className={`mb-0.5 flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-xs ${selectedId === y.id ? 'bg-violet-600/30 text-violet-100' : 'text-slate-300 hover:bg-slate-800'}`}
              >
                <span className="truncate">{y.commonEnglishName || y.chineseNameTW}</span>
                {edited && <span className="ml-1 text-[9px] text-amber-400">●</span>}
              </button>
            );
          })}
          {list.length === 0 && <p className="px-2 py-3 text-xs text-slate-500">No matching spirit.</p>}
        </div>
      </div>

      {/* right: editor */}
      {!def ? (
        <div className="flex flex-1 items-center justify-center text-sm text-slate-500">Select a spirit to start editing.</div>
      ) : (
        <div className="flex-1 space-y-4 overflow-y-auto pr-1 text-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-violet-100">{def.commonEnglishName || def.chineseNameTW}</h3>
              <p className="text-[11px] text-slate-500">{def.id}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={testBattle} className="rounded-md border border-red-700/50 bg-red-700/20 px-3 py-1.5 text-xs font-semibold text-red-100 hover:bg-red-700/30">⚔ Test Battle</button>
              {isCustom && (
                <button
                  onClick={() => { useGeneratedSpiritStore.getState().removeSpirit(selectedId); setSelectedId(SPIRIT_DEFINITIONS[0]?.id ?? ''); }}
                  className="rounded-md border border-slate-600 bg-slate-800/70 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >🗑 Delete</button>
              )}
            </div>
          </div>
          {msg && <p className="rounded bg-amber-900/40 px-2 py-1 text-[11px] text-amber-200">{msg}</p>}

          {/* identity */}
          <section className="grid grid-cols-2 gap-3">
            <Field label="Common English name (commonEnglishName)">
              <input
                value={def.commonEnglishName}
                onChange={(e) => setOverride(selectedId, { commonEnglishName: e.target.value })}
                className={sel}
              />
            </Field>
            <Field label="Rarity (rarityTier)">
              <select value={def.rarityTier} onChange={(e) => setOverride(selectedId, { rarityTier: e.target.value as SpiritRarityTier })} className={sel}>
                {RARITIES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </Field>
            <Field label="Tribe (tribe · mainline)">
              <select value={mainlineTribe(def.tribeByGame)} onChange={(e) => setOverride(selectedId, { tribeMainline: e.target.value as SpiritTribe })} className={sel}>
                {TRIBES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Rank (rank · mainline)">
              <select value={mainlineRank(def.rankByGame)} onChange={(e) => setOverride(selectedId, { rankMainline: e.target.value as SpiritRankByGame })} className={sel}>
                {RANKS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </Field>
            <Field label="Element (element)">
              <select value={def.element ?? ''} onChange={(e) => setOverride(selectedId, { element: (e.target.value || undefined) as SpiritElement | undefined })} className={sel}>
                <option value="">(derived from tribe)</option>
                {ELEMENTS.map((el) => <option key={el} value={el}>{el}</option>)}
              </select>
            </Field>
          </section>

          {/* Phase 98 — evolution chain */}
          <section>
            <h4 className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">Evolution (evolution)</h4>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Evolves into (toSpiritId)">
                <select
                  value={def.evolution?.toSpiritId ?? ''}
                  onChange={(e) => setOverride(selectedId, { evolution: e.target.value ? { ...def.evolution, toSpiritId: e.target.value } : undefined })}
                  className={sel}
                >
                  <option value="">(none)</option>
                  {SPIRIT_DEFINITIONS.filter((y) => y.id !== selectedId).map((y) => <option key={y.id} value={y.id}>{y.commonEnglishName || y.chineseNameTW}</option>)}
                </select>
              </Field>
              {def.evolution?.toSpiritId && (
                <>
                  <Field label="Min level (minLevel)">
                    <input type="number" min={1} value={def.evolution.minLevel ?? 1} onChange={(e) => setOverride(selectedId, { evolution: { ...def.evolution!, minLevel: parseInt(e.target.value, 10) || 1 } })} className={`w-20 rounded bg-slate-800 px-2 py-1 text-xs text-slate-100 border border-slate-700`} />
                  </Field>
                  <Field label="Min friendship (minFriendship)">
                    <input type="number" min={0} value={def.evolution.minFriendship ?? 0} onChange={(e) => setOverride(selectedId, { evolution: { ...def.evolution!, minFriendship: parseInt(e.target.value, 10) || 0 } })} className={`w-20 rounded bg-slate-800 px-2 py-1 text-xs text-slate-100 border border-slate-700`} />
                  </Field>
                  <Field label="Required item (itemId)">
                    <input value={def.evolution.itemId ?? ''} onChange={(e) => setOverride(selectedId, { evolution: { ...def.evolution!, itemId: e.target.value || undefined } })} placeholder="item_..." className={sel} />
                  </Field>
                </>
              )}
            </div>
          </section>

          {/* roles */}
          <section>
            <h4 className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">Roles (roles)</h4>
            <div className="flex flex-wrap gap-1">
              {ROLES.map((r) => {
                const on = def.roles.includes(r);
                return (
                  <button
                    key={r}
                    onClick={() => setOverride(selectedId, { roles: on ? def.roles.filter((x) => x !== r) : [...def.roles, r] })}
                    className={`rounded px-2 py-0.5 text-[11px] ${on ? 'bg-violet-600/40 text-violet-100' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                  >{r}</button>
                );
              })}
            </div>
          </section>

          {/* base stats + Lv1/Lv50 preview */}
          <section>
            <h4 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-violet-300">Base stats (baseStats) · Lv1 / Lv50 estimates at right</h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {STAT_ORDER.map((k) => (
                <div key={k} className="flex items-center gap-2">
                  <span className="w-14 shrink-0 text-[11px] font-semibold text-slate-300">{STAT_LABEL[k]}</span>
                  <input
                    type="number"
                    value={def.baseStats[k]}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      if (Number.isFinite(n)) setOverride(selectedId, { baseStats: { [k]: n } });
                    }}
                    className="w-20 rounded bg-slate-800 px-2 py-1 text-xs text-slate-100 border border-slate-700"
                  />
                  <span className="text-[10px] tabular-nums text-slate-500">{lv1?.[k]} / {lv50?.[k]}</span>
                </div>
              ))}
            </div>
          </section>

          {/* growth + model profile */}
          <section className="grid grid-cols-2 gap-3">
            <Field label="Growth curve (growthProfileId)">
              <select value={def.growthProfileId} onChange={(e) => setOverride(selectedId, { growthProfileId: e.target.value })} className={sel}>
                {SPIRIT_GROWTH_PROFILES.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </Field>
            <Field label="Model (modelProfileId)">
              <select value={def.modelProfileId} onChange={(e) => setOverride(selectedId, { modelProfileId: e.target.value })} className={sel}>
                {SPIRIT_MODEL_PROFILES.map((m) => <option key={m.id} value={m.id}>{m.placeholderLabel}</option>)}
              </select>
            </Field>
          </section>

          {/* animation situation → track mapping (per model) */}
          {(() => {
            const profile = getSpiritModelProfile(def.modelProfileId);
            const asset = profile?.modelAssetId ? resolveModelAsset(profile.modelAssetId) : undefined;
            const ready = profile?.modelStatus === 'ready' && !!asset;
            return (
              <section>
                <h4 className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">Animation mapping (situation → track) · this model</h4>
                {ready && asset ? (
                  <Suspense fallback={<p className="text-[11px] text-slate-500">Loading model animations…</p>}>
                    <AnimationMapping assetId={profile!.modelAssetId!} path={asset.path} />
                  </Suspense>
                ) : (
                  <p className="text-[11px] text-slate-500">This model is not ready (stub); set modelProfileId to a model with a GLB to map animations.</p>
                )}
              </section>
            );
          })()}

          {/* skills */}
          <section>
            <h4 className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">Skills (skillIds)</h4>
            <div className="flex flex-wrap gap-1">
              {SPIRIT_SKILL_DEFINITIONS.map((s) => {
                const on = def.skillIds.includes(s.id);
                return (
                  <button
                    key={s.id}
                    title={s.description}
                    onClick={() => setOverride(selectedId, { skillIds: on ? def.skillIds.filter((x) => x !== s.id) : [...def.skillIds, s.id] })}
                    className={`rounded px-2 py-0.5 text-[11px] ${on ? 'bg-emerald-600/40 text-emerald-100' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                  >{s.name}</button>
                );
              })}
            </div>
          </section>

          {/* passives */}
          <section>
            <h4 className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">Passives (passiveAbilityIds)</h4>
            <div className="flex flex-wrap gap-1">
              {SPIRIT_PASSIVE_ABILITIES.map((p) => {
                const on = def.passiveAbilityIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    title={p.description}
                    onClick={() => setOverride(selectedId, { passiveAbilityIds: on ? def.passiveAbilityIds.filter((x) => x !== p.id) : [...def.passiveAbilityIds, p.id] })}
                    className={`rounded px-2 py-0.5 text-[11px] ${on ? 'bg-sky-600/40 text-sky-100' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                  >{p.name}</button>
                );
              })}
            </div>
          </section>

          {/* actions */}
          <section className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-3">
            <button
              onClick={() => resetSpirit(selectedId)}
              disabled={!ov}
              className="rounded-md border border-slate-600 bg-slate-800/70 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-700 disabled:opacity-40"
            >↶ Reset this spirit</button>
            <button onClick={() => resetAll()} className="rounded-md border border-amber-700/50 bg-amber-700/15 px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-700/25">↺ Reset all</button>
            <button onClick={saveToFile} className="rounded-md border border-violet-600/50 bg-violet-600/25 px-3 py-1.5 text-xs font-semibold text-violet-100 hover:bg-violet-600/35">💾 Bake & save (download spiritEditOverrides.ts)</button>
            {ov && <span className="text-[10px] text-amber-400">● This spirit has unbaked edits (auto-saved to localStorage)</span>}
          </section>
        </div>
      )}
    </div>
  );
};
