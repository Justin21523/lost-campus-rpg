import { useState } from 'react';
import { Database, Download, Search, Sparkles, X } from 'lucide-react';
import { generateSpiritCodex } from '../services/llmService';
import type { SpiritCodexGenerationResult } from '../types/llm';
import type { VerificationStatus } from '../types/source';
import type { SpiritDefinition, SpiritRole } from '../types/spirit';
import type { SpiritModelStatus } from '../types/spiritModel';
import { SPIRIT_DEFINITIONS, getSpiritCodexProfile } from '../data/spiritDefinitions';
import { getSpiritSkill } from '../data/spiritSkills';
import { getSpiritPassive } from '../data/spiritPassives';
import { getSpiritGrowthProfile } from '../data/spiritGrowthProfiles';
import { getSpiritFriendshipProfile } from '../data/spiritFriendshipProfiles';
import { getSpiritDispatchProfile } from '../data/spiritDispatchProfiles';
import { getSpiritModelProfile } from '../data/spiritModelProfiles';
import { computeExpReward } from '../data/spiritExpRewards';
import { useCodexStore } from '../stores/codexStore';
import { useSpiritRosterStore, DISPATCH_SIZE } from '../stores/spiritRosterStore';
import { useSpiritTeamStore } from '../stores/spiritTeamStore';
import { useSpiritManagerStore } from '../stores/spiritManagerStore';
import { downloadJson } from '../game/spirit/exportJson';
import { autoSave } from '../game/save/autoSave';

interface SpiritManagerPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const ROLES: SpiritRole[] = ['attacker', 'tank', 'healer', 'buffer', 'debuffer', 'controller', 'explorer', 'scout', 'collector', 'guardian', 'bossKiller', 'support', 'questSpecialist'];
const VERIFS: VerificationStatus[] = ['Confirmed', 'Likely', 'Speculative', 'Needs Verification'];
const MODEL_STATUSES: SpiritModelStatus[] = ['stub', 'inProgress', 'ready', 'needsRigging'];
const RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'hidden'];

const verifColor = (s: VerificationStatus): string =>
  s === 'Confirmed' ? 'text-emerald-400' : s === 'Likely' ? 'text-sky-400' : s === 'Speculative' ? 'text-amber-400' : 'text-red-400';
const verifDot = (s: VerificationStatus): string =>
  s === 'Confirmed' ? 'bg-emerald-400' : s === 'Likely' ? 'bg-sky-400' : s === 'Speculative' ? 'bg-amber-400' : 'bg-red-400';
const modelColor = (s: SpiritModelStatus): string =>
  s === 'ready' ? 'bg-emerald-400' : s === 'inProgress' ? 'bg-amber-400' : s === 'needsRigging' ? 'bg-orange-400' : 'bg-slate-500';

const ALL_TRIBES = Array.from(
  new Set(SPIRIT_DEFINITIONS.flatMap((d) => Object.values(d.tribeByGame))),
).sort();

const ALL_BIOMES = Array.from(
  new Set(SPIRIT_DEFINITIONS.flatMap((d) => d.defaultBiomeTags)),
).sort();

const Select = ({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) => (
  <label className="block">
    <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</span>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200 focus:border-violet-500/60 focus:outline-none"
    >
      <option value="all">All</option>
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  </label>
);

export const SpiritManagerPanel = ({ isOpen, onClose }: SpiritManagerPanelProps) => {
  const overrides = useSpiritManagerStore((s) => s.modelStatusOverrides);
  const instances = useSpiritRosterStore((s) => s.instances);
  const unlocked = useCodexStore((s) => s.unlockedSpiritIds);

  const [selectedId, setSelectedId] = useState<string | null>(SPIRIT_DEFINITIONS[0]?.id ?? null);
  const [query, setQuery] = useState('');
  const [fTribe, setFTribe] = useState('all');
  const [fBiome, setFBiome] = useState('all');
  const [fRole, setFRole] = useState('all');
  const [fVerif, setFVerif] = useState('all');
  const [fModel, setFModel] = useState('all');
  const [fRarity, setFRarity] = useState('all');
  const [fOwned, setFOwned] = useState('all');
  const [fDiscovered, setFDiscovered] = useState('all');
  const [fAssign, setFAssign] = useState('all');

  if (!isOpen) return null;

  const effectiveModelStatus = (def: SpiritDefinition): SpiritModelStatus =>
    overrides[def.id] ?? getSpiritModelProfile(def.modelProfileId)?.modelStatus ?? 'stub';
  const ownedInstance = (spiritId: string) => instances.find((i) => i.spiritId === spiritId);
  const isDiscovered = (id: string) => unlocked.includes(id);

  const q = query.trim().toLowerCase();
  const list = SPIRIT_DEFINITIONS.filter((d) => {
    if (q && ![d.japaneseName, d.romajiName, d.officialEnglishName, d.chineseNameTW, ...d.tags].join(' ').toLowerCase().includes(q)) return false;
    if (fTribe !== 'all' && !Object.values(d.tribeByGame).includes(fTribe as never)) return false;
    if (fBiome !== 'all' && !d.defaultBiomeTags.includes(fBiome)) return false;
    if (fRole !== 'all' && !d.roles.includes(fRole as SpiritRole)) return false;
    if (fVerif !== 'all' && d.verificationStatus !== fVerif) return false;
    if (fModel !== 'all' && effectiveModelStatus(d) !== fModel) return false;
    if (fRarity !== 'all' && d.rarityTier !== fRarity) return false;
    const inst = ownedInstance(d.id);
    if (fOwned === 'owned' && !inst) return false;
    if (fOwned === 'unowned' && inst) return false;
    if (fDiscovered === 'yes' && !isDiscovered(d.id)) return false;
    if (fDiscovered === 'no' && isDiscovered(d.id)) return false;
    if (fAssign !== 'all') {
      const a = inst?.assignmentStatus.assignedTo ?? 'none';
      if (fAssign === 'none' && a !== 'none') return false;
      if (fAssign === 'party' && a !== 'party') return false;
      if (fAssign === 'dispatch' && a !== 'dispatch') return false;
    }
    return true;
  });

  const selected = SPIRIT_DEFINITIONS.find((d) => d.id === selectedId) ?? null;

  const exportModelReport = () =>
    downloadJson('spirit-model-status.json', SPIRIT_DEFINITIONS.map((d) => ({
      id: d.id, name: d.commonEnglishName, modelProfileId: d.modelProfileId, modelStatus: effectiveModelStatus(d),
    })));

  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/75 p-3 backdrop-blur-md">
      <div className="flex h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-violet-700/50 bg-slate-950/97 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-violet-900/40 to-slate-900 px-5 py-3">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-violet-300" />
            <h2 className="text-lg font-bold text-slate-50">Spirit Manager <span className="text-xs font-normal text-slate-500">(dev tool)</span></h2>
            <span className="ml-2 text-xs text-slate-500">{list.length}/{SPIRIT_DEFINITIONS.length}</span>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"><X size={20} /></button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[220px_1fr_320px]">
          {/* Left: filters */}
          <div className="min-h-0 space-y-3 overflow-y-auto border-r border-slate-800 p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name/tags…" className="w-full rounded-md border border-slate-700 bg-slate-900 py-1.5 pl-8 pr-2 text-sm text-slate-200 placeholder:text-slate-500 focus:border-violet-500/60 focus:outline-none" />
            </div>
            <Select label="Tribe" value={fTribe} onChange={setFTribe} options={ALL_TRIBES} />
            <Select label="Biome" value={fBiome} onChange={setFBiome} options={ALL_BIOMES} />
            <Select label="Role" value={fRole} onChange={setFRole} options={ROLES} />
            <Select label="Verification" value={fVerif} onChange={setFVerif} options={VERIFS} />
            <Select label="Model Status" value={fModel} onChange={setFModel} options={MODEL_STATUSES} />
            <Select label="Rarity" value={fRarity} onChange={setFRarity} options={RARITIES} />
            <Select label="Owned" value={fOwned} onChange={setFOwned} options={['owned', 'unowned']} />
            <Select label="Discovered" value={fDiscovered} onChange={setFDiscovered} options={['yes', 'no']} />
            <Select label="Assignment" value={fAssign} onChange={setFAssign} options={['none', 'party', 'dispatch']} />

            <div className="space-y-1 border-t border-slate-800 pt-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Export JSON</div>
              <button onClick={() => downloadJson('spirit-definitions.json', SPIRIT_DEFINITIONS)} className="flex w-full items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-200 hover:bg-slate-800"><Download className="h-3.5 w-3.5" /> Definitions</button>
              <button onClick={() => downloadJson('spirit-collection.json', useSpiritRosterStore.getState().getSaveData())} className="flex w-full items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-200 hover:bg-slate-800"><Download className="h-3.5 w-3.5" /> Collection</button>
              <button onClick={exportModelReport} className="flex w-full items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-200 hover:bg-slate-800"><Download className="h-3.5 w-3.5" /> Model report</button>
            </div>
          </div>

          {/* Middle: list */}
          <div className="min-h-0 overflow-y-auto p-3">
            <div className="space-y-1.5">
              {list.map((d) => {
                const inst = ownedInstance(d.id);
                return (
                  <button key={d.id} onClick={() => setSelectedId(d.id)} className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left ${selectedId === d.id ? 'border-violet-400/70 bg-violet-500/10' : 'border-slate-800 bg-slate-900/50 hover:bg-slate-900'}`}>
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${verifDot(d.verificationStatus)}`} title={d.verificationStatus} />
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${modelColor(effectiveModelStatus(d))}`} title={`model: ${effectiveModelStatus(d)}`} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-slate-100">{d.commonEnglishName || d.romajiName} <span className="text-xs text-slate-500">· {d.chineseNameTW}</span></div>
                      <div className="truncate text-[11px] text-slate-500">{d.roles.join(' · ')} · {d.rarityTier}</div>
                    </div>
                    <div className="flex shrink-0 gap-1 text-[10px]">
                      {isDiscovered(d.id) && <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-sky-300">seen</span>}
                      {inst && <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-300">Lv{inst.level}</span>}
                    </div>
                  </button>
                );
              })}
              {list.length === 0 && <p className="py-8 text-center text-sm text-slate-600">No match.</p>}
            </div>
          </div>

          {/* Right: inspector */}
          <aside className="min-h-0 overflow-y-auto border-l border-slate-800 bg-slate-900/40 p-4 text-sm">
            {!selected ? (
              <p className="text-slate-500">Select a spirit.</p>
            ) : (
              <Inspector def={selected} modelStatus={effectiveModelStatus(selected)} inst={ownedInstance(selected.id)} discovered={isDiscovered(selected.id)} />
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

// ── Inspector + debug ops ─────────────────────────────────────────────────────
const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
  <div className="flex justify-between gap-3 py-0.5 text-xs"><span className="text-slate-500">{k}</span><span className="text-right text-slate-200">{v}</span></div>
);

const Inspector = ({
  def, modelStatus, inst, discovered,
}: {
  def: SpiritDefinition;
  modelStatus: SpiritModelStatus;
  inst: ReturnType<typeof useSpiritRosterStore.getState>['instances'][number] | undefined;
  discovered: boolean;
}) => {
  const codex = getSpiritCodexProfile(def.codexProfileId);
  const friendship = getSpiritFriendshipProfile(def.friendshipProfileId);
  const dispatch = getSpiritDispatchProfile(def.dispatchProfileId);
  const model = getSpiritModelProfile(def.modelProfileId);
  const growth = getSpiritGrowthProfile(def.growthProfileId);

  // Phase 35: dispatch slots now belong to the team store (single authority).
  const dispatchSlots = useSpiritTeamStore((s) => s.team.dispatch);
  const inDispatch = inst ? dispatchSlots.includes(inst.instanceId) : false;

  const op = useSpiritRosterStore;
  const team = useSpiritTeamStore;
  const recruit = () => { op.getState().recruitFromDefinition(def.id, 'admin'); autoSave(); };
  const release = () => { if (inst) { team.getState().removeInstanceEverywhere(inst.instanceId); op.getState().removeInstance(inst.instanceId); autoSave(); } };
  const setLvl = (n: number) => { if (inst) { op.getState().setLevel(inst.instanceId, n); autoSave(); } };
  const addExp = () => { if (inst) { op.getState().addExp(inst.instanceId, 50); autoSave(); } };
  const setFriend = (n: number) => { if (inst) { op.getState().setFriendshipLevel(inst.instanceId, n); autoSave(); } };
  const fav = () => { if (inst) { op.getState().toggleFavorite(inst.instanceId); autoSave(); } };
  const assignDispatch = () => { if (inst) { team.getState().assignToFirstFree('dispatch', inst.instanceId); autoSave(); } };
  const unassignDispatch = () => {
    if (!inst) return;
    const i = team.getState().team.dispatch.indexOf(inst.instanceId);
    if (i >= 0) { team.getState().unassign('dispatch', i); autoSave(); }
  };

  const btn = 'rounded-md border border-slate-700 bg-slate-800/70 px-2 py-1 text-xs text-slate-200 hover:bg-slate-800 disabled:opacity-40';

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <span className={`h-3 w-3 rounded-full ${verifDot(def.verificationStatus)}`} />
          <h3 className="text-xl font-bold text-slate-50">{def.commonEnglishName || def.romajiName}</h3>
        </div>
        <div className="mt-0.5 text-xs text-slate-400">{def.japaneseName} · {def.romajiName} · {def.chineseNameTW}/{def.chineseNameHK}/{def.chineseNameCN}</div>
        <div className={`mt-1 text-xs font-semibold ${verifColor(def.verificationStatus)}`}>{def.verificationStatus}</div>
      </div>

      <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-2">
        <Row k="Roles" v={def.roles.join(', ')} />
        <Row k="Rarity" v={def.rarityTier} />
        <Row k="Tribe" v={Object.entries(def.tribeByGame).map(([g, t]) => `${g}:${t}`).join(', ') || '—'} />
        <Row k="Rank" v={Object.entries(def.rankByGame).map(([g, r]) => `${g}:${r}`).join(', ') || '—'} />
        <Row k="Tags" v={def.tags.join(', ') || '—'} />
        <Row k="Discovered" v={discovered ? 'yes' : 'no'} />
        <Row k="Owned" v={inst ? `yes (Lv ${inst.level}, friend ${inst.friendshipLevel}${inst.isFavorite ? ', ★' : ''})` : 'no'} />
        <Row k="Assignment" v={inst?.assignmentStatus.assignedTo ?? 'none'} />
      </section>

      <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-2">
        <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">Base Stats</div>
        <div className="grid grid-cols-2 gap-x-3 text-xs">
          {(Object.entries(def.baseStats) as [string, number][]).map(([k, v]) => (
            <div key={k} className="flex justify-between"><span className="text-slate-500">{k}</span><span className="text-slate-200">{v}</span></div>
          ))}
        </div>
        <Row k="Growth" v={growth ? `${growth.name} (max ${growth.maxLevel})` : def.growthProfileId} />
      </section>

      <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-xs text-slate-300">
        <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">Skills</div>
        {def.skillIds.map((id) => { const s = getSpiritSkill(id); return <div key={id}>• {s ? `${s.name} (${s.skillType}, Lv${s.requiredLevel})` : id}</div>; })}
        <div className="mb-1 mt-2 text-[10px] font-bold uppercase tracking-wider text-violet-300">Passives</div>
        {def.passiveAbilityIds.length === 0 ? <div className="text-slate-500">—</div> : def.passiveAbilityIds.map((id) => { const p = getSpiritPassive(id); return <div key={id}>• {p ? `${p.name} (${p.abilityType})` : id}</div>; })}
      </section>

      <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-xs">
        <Row k="Model" v={<span className="inline-flex items-center gap-1"><span className={`h-2.5 w-2.5 rounded-full ${modelColor(modelStatus)}`} />{modelStatus} · {model?.placeholderModelType}</span>} />
        <Row k="Friendship" v={friendship ? `recruit ${Math.round(friendship.baseRecruitChance * 100)}% · x${friendship.friendshipGrowthRate}` : def.friendshipProfileId} />
        <Row k="Dispatch" v={dispatch ? dispatch.name : def.dispatchProfileId} />
        <Row k="Codex" v={codex?.displayCategory ?? def.codexProfileId} />
      </section>

      {(def.canonNotes || def.adaptationNotes) && (
        <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-2 text-xs text-slate-400">
          {def.canonNotes && <p><span className="text-slate-500">Canon:</span> {def.canonNotes}</p>}
          {def.adaptationNotes && <p className="mt-1"><span className="text-slate-500">Adaptation:</span> {def.adaptationNotes}</p>}
          {def.sourceRefs.length > 0 && <p className="mt-1 text-slate-500">Sources: {def.sourceRefs.map((s) => `${s.sourceType}/${s.reliabilityLevel}`).join(', ')}</p>}
        </section>
      )}

      {/* Debug ops */}
      <section className="rounded-lg border border-violet-800/50 bg-violet-950/20 p-2">
        <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-violet-300">Debug Ops</div>
        <div className="flex flex-wrap gap-1.5">
          <button className={btn} onClick={() => { useCodexStore.getState().unlockSpirit(def.id); autoSave(); }}>Mark discovered</button>
          {inst ? (
            <>
              <button className={btn} onClick={release}>Remove</button>
              <button className={btn} onClick={() => setLvl(inst.level + 1)}>Level +1</button>
              <button className={btn} onClick={() => setLvl(Math.max(1, inst.level - 1))}>Level −1</button>
              <button className={btn} onClick={addExp}>+50 EXP</button>
              <button className={btn} onClick={() => { op.getState().grantExp(inst.instanceId, computeExpReward('dispatch', { level: inst.level }), 'dispatch'); autoSave(); }}>Claim dispatch EXP</button>
              <button className={btn} onClick={() => setFriend(inst.friendshipLevel + 1)}>Friend +1</button>
              <button className={btn} onClick={fav}>{inst.isFavorite ? 'Unfavorite' : 'Favorite'}</button>
              {inDispatch
                ? <button className={btn} onClick={unassignDispatch}>Unassign dispatch</button>
                : <button className={btn} onClick={assignDispatch}>Assign dispatch</button>}
            </>
          ) : (
            <button className={btn} onClick={recruit}>Add to collection</button>
          )}
        </div>
        <div className="mt-2">
          <span className="mr-2 text-[10px] uppercase tracking-wider text-slate-500">Model status</span>
          <span className="inline-flex gap-1">
            {MODEL_STATUSES.map((st) => (
              <button key={st} className={`${btn} ${modelStatus === st ? 'ring-1 ring-violet-400' : ''}`} onClick={() => useSpiritManagerStore.getState().setModelStatusOverride(def.id, st)}>{st}</button>
            ))}
          </span>
        </div>
      </section>

      <p className="text-[10px] text-slate-600">Dispatch slots: {DISPATCH_SIZE}. Changes are in-memory; press 💾 Save (HUD) to persist owned/level/friendship. Model status persists to its own localStorage.</p>

      <CodexAISection def={def} />
    </div>
  );
};

// ── Codex AI section (LLM draft writer) ──────────────────────────────────────

const CODEX_TONES = ['atmospheric', 'whimsical', 'eerie', 'serious'] as const;
type CodexTone = typeof CODEX_TONES[number];

const DRAFT_FIELDS: { key: keyof SpiritCodexGenerationResult; label: string }[] = [
  { key: 'shortDescription', label: 'Short' },
  { key: 'longDescription',  label: 'Long' },
  { key: 'habitatHint',      label: 'Habitat' },
  { key: 'friendshipHint',   label: 'Friendship' },
  { key: 'dispatchHint',     label: 'Dispatch' },
  { key: 'battleHint',       label: 'Battle' },
  { key: 'bossHint',         label: 'Boss' },
  { key: 'discoveryHint',    label: 'Discovery' },
];

const CodexAISection = ({ def }: { def: SpiritDefinition }) => {
  const [generating, setGenerating] = useState(false);
  const [draft, setDraft] = useState<SpiritCodexGenerationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tone, setTone] = useState<CodexTone>('atmospheric');
  const appliedDraft = useCodexStore((s) => s.llmDrafts[def.id]);

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const friendship = getSpiritFriendshipProfile(def.friendshipProfileId);
      const dispatch = getSpiritDispatchProfile(def.dispatchProfileId);
      const result = await generateSpiritCodex({
        spiritId: def.id,
        spiritName: def.commonEnglishName || def.romajiName,
        romajiName: def.romajiName,
        tribe: def.tribeByGame?.['mainline'] ?? 'Unknown',
        roles: def.roles,
        biomeTags: def.defaultBiomeTags,
        personalityTags: def.defaultPersonalityTags,
        statsSummary: `HP:${def.baseStats.hp} ATK:${def.baseStats.attack} DEF:${def.baseStats.defense} SPD:${def.baseStats.speed}`,
        friendshipProfileSummary: friendship?.notes ?? `recruit ${Math.round((friendship?.baseRecruitChance ?? 0.3) * 100)}%`,
        dispatchProfileSummary: dispatch?.name ?? 'standard',
        verificationStatus: def.verificationStatus,
        tone,
        language: 'en',
      });
      setDraft(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setGenerating(false);
    }
  };

  const handleApply = () => {
    if (!draft) return;
    useCodexStore.getState().setLLMDraft(def.id, draft);
    setDraft(null);
  };

  const handleExport = () => {
    if (!draft) return;
    const payload = { spiritId: def.id, spiritName: def.commonEnglishName || def.romajiName, ...draft };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `codex_draft_${def.id}.json`;
    a.click();
  };

  return (
    <section className="rounded-lg border border-violet-800/40 bg-violet-950/20 p-2 text-xs">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-violet-400" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-violet-300">Codex AI</span>
        </div>
        {appliedDraft && (
          <span className="rounded border border-emerald-700/40 bg-emerald-950/20 px-1.5 py-0.5 text-[9px] text-emerald-400">
            Applied ✓
          </span>
        )}
      </div>

      {/* Controls */}
      <div className="mb-2 flex items-center gap-2">
        <select
          value={tone}
          onChange={(e) => setTone(e.target.value as CodexTone)}
          className="rounded bg-slate-800 px-1.5 py-1 text-[11px] text-white outline-none focus:ring-1 focus:ring-violet-600"
        >
          {CODEX_TONES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="flex items-center gap-1 rounded-md bg-violet-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-violet-600 disabled:opacity-50"
        >
          <Sparkles className={`h-3 w-3 ${generating ? 'animate-pulse' : ''}`} />
          {generating ? 'Generating…' : 'Generate Codex Draft'}
        </button>
      </div>

      {error && (
        <div className="mb-2 rounded border border-red-700/40 bg-red-950/30 px-2 py-1 font-mono text-[10px] text-red-300">
          {error}
        </div>
      )}

      {/* Draft review */}
      {draft && (
        <div className="space-y-2">
          <div className="rounded border border-violet-700/40 bg-violet-950/30 p-2">
            <div className="mb-1.5 flex items-center gap-1.5">
              <span className="rounded border border-yellow-700/40 bg-yellow-950/20 px-1.5 py-0.5 text-[9px] font-bold text-yellow-400">
                llmGenerated · needsReview
              </span>
            </div>
            {DRAFT_FIELDS.map(({ key, label }) => {
              const val = draft[key] as string | undefined;
              if (!val) return null;
              return (
                <div key={key} className="mt-1 flex gap-2 text-[11px]">
                  <span className="w-20 shrink-0 text-slate-500">{label}</span>
                  <span className="text-slate-200">{val}</span>
                </div>
              );
            })}
            {(draft.warningNotes?.length ?? 0) > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1">
                {draft.warningNotes!.map((w, i) => (
                  <span key={i} className="rounded border border-orange-700/40 bg-orange-950/20 px-1.5 py-0.5 text-[9px] text-orange-300">
                    ⚠ {w}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-1.5">
            <button onClick={handleApply} className="flex items-center gap-1 rounded-md bg-emerald-700 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-600">
              Apply to Runtime
            </button>
            <button onClick={handleExport} className="flex items-center gap-1 rounded-md bg-slate-700 px-2 py-1 text-[11px] font-semibold text-white hover:bg-slate-600">
              <Download className="h-3 w-3" />
              Export JSON
            </button>
            <button onClick={() => { setDraft(null); setError(null); }} className="rounded-md bg-slate-800 px-2 py-1 text-[11px] text-slate-400 hover:bg-slate-700">
              Discard
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
