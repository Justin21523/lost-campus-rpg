import { useMemo, useState } from 'react';
import type { QuestStatus } from '../../types/quest';
import { YOKAI_DEFINITIONS } from '../../data/yokaiDefinitions';
import { useProgressionStore } from '../../stores/progressionStore';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';
import { useYokaiTeamStore } from '../../stores/yokaiTeamStore';
import { useFriendshipStore } from '../../stores/friendshipStore';
import { useCodexStore } from '../../stores/codexStore';
import { useQuestStore } from '../../stores/questStore';
import { useUiStore, type PanelId } from '../../stores/uiStore';
import { useLLMSettingsStore } from '../../stores/llmSettingsStore';
import { useActivityStore } from '../../stores/activityStore';
import { useActivityAutoStore } from '../../stores/activityAutoStore';
import { useQuestDirectorStore } from '../../stores/questDirectorStore';
import { refillQuestBoard } from '../../game/quest/questDirectorEngine';
import { ACTIVITY_DEFINITIONS } from '../../data/activities';
import type { ActivityTriggerType } from '../../types/activity';
import { checkLLMHealth } from '../../services/llmService';
import { generateAndApplyNextRegion } from '../../game/generation/expandWorld';
import { autoSave } from '../../game/save/autoSave';

// Phase C — Director ("control brain"): live god-mode control over player level/exp,
// owned yokai + level + party, friendship/codex, and quest state. Every action uses the
// existing store bulk setters (same as the save system), so it's all reversible via a
// normal load/reset. Mirrors the debugUnlockAll pattern.

type Section = 'player' | 'roster' | 'social' | 'quest' | 'generation';
const SECTIONS: { id: Section; label: string }[] = [
  { id: 'player', label: '🧑 Player' },
  { id: 'roster', label: '👾 Yokai / Party' },
  { id: 'social', label: '💞 Friendship / Codex' },
  { id: 'quest', label: '📜 Quests' },
  { id: 'generation', label: '🤖 Generation / LLM' },
];

const Btn = ({ onClick, children, tone = 'slate', disabled }: { onClick: () => void; children: React.ReactNode; tone?: 'slate' | 'violet' | 'emerald' | 'amber'; disabled?: boolean }) => {
  const tones: Record<string, string> = {
    slate: 'border-slate-600 bg-slate-800/70 hover:bg-slate-700 text-slate-100',
    violet: 'border-violet-600/50 bg-violet-600/25 hover:bg-violet-600/35 text-violet-100',
    emerald: 'border-emerald-700/50 bg-emerald-700/20 hover:bg-emerald-700/30 text-emerald-100',
    amber: 'border-amber-700/50 bg-amber-700/15 hover:bg-amber-700/25 text-amber-100',
  };
  return <button onClick={onClick} disabled={disabled} className={`rounded-md border px-2.5 py-1 text-xs font-semibold disabled:opacity-40 ${tones[tone]}`}>{children}</button>;
};

const Head = ({ children }: { children: React.ReactNode }) => (
  <h4 className="mb-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">{children}</h4>
);

// ── Player ────────────────────────────────────────────────────────────────
const PlayerSection = () => {
  const level = useProgressionStore((s) => s.level);
  const exp = useProgressionStore((s) => s.exp);
  const [lv, setLv] = useState(level);
  const [xp, setXp] = useState(exp);

  const apply = (nextLv: number, nextXp: number) => {
    const friendship = useProgressionStore.getState().yokaiFriendship;
    useProgressionStore.getState().setProgressionData({ level: Math.max(1, nextLv), exp: Math.max(0, nextXp), yokaiFriendship: friendship });
    setLv(Math.max(1, nextLv)); setXp(Math.max(0, nextXp));
    autoSave();
  };

  return (
    <section className="space-y-2">
      <Head>Player level / exp</Head>
      <div className="flex items-center gap-2 text-xs">
        <label className="flex items-center gap-1">Lv <input type="number" min={1} value={lv} onChange={(e) => setLv(parseInt(e.target.value, 10) || 1)} className="w-16 rounded bg-slate-800 px-1.5 py-0.5 text-right text-slate-100" /></label>
        <label className="flex items-center gap-1">EXP <input type="number" min={0} value={xp} onChange={(e) => setXp(parseInt(e.target.value, 10) || 0)} className="w-20 rounded bg-slate-800 px-1.5 py-0.5 text-right text-slate-100" /></label>
        <Btn tone="violet" onClick={() => apply(lv, xp)}>Apply</Btn>
      </div>
      <div className="flex gap-1.5">
        <Btn onClick={() => apply(1, 0)}>Lv 1</Btn>
        <Btn onClick={() => apply(25, 0)}>Lv 25</Btn>
        <Btn onClick={() => apply(50, 0)}>Lv 50</Btn>
      </div>
      <p className="text-[11px] text-slate-500">Current: Lv {level} · {exp} exp</p>
    </section>
  );
};

// ── Roster / Party ────────────────────────────────────────────────────────
const RosterSection = () => {
  const instances = useYokaiRosterStore((s) => s.instances);
  const [query, setQuery] = useState('');
  const [lvl, setLvl] = useState(25);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return YOKAI_DEFINITIONS.filter((y) => !q || y.id.toLowerCase().includes(q) || y.commonEnglishName.toLowerCase().includes(q) || y.chineseNameTW.toLowerCase().includes(q));
  }, [query]);

  const instanceFor = (defId: string) => instances.find((i) => i.yokaiId === defId);

  const recruit = (defId: string) => {
    const roster = useYokaiRosterStore.getState();
    const inst = roster.instances.find((i) => i.yokaiId === defId);
    if (!inst) {
      const id = roster.recruitFromDefinition(defId, 'director', lvl);
      if (id) {
        roster.setLevel(id, lvl);
        useFriendshipStore.getState().markRecruited(defId);
        useCodexStore.getState().unlockYokai(defId);
      }
    } else {
      roster.setLevel(inst.instanceId, lvl);
    }
    autoSave();
  };

  const toParty = (defId: string) => {
    const inst = useYokaiRosterStore.getState().instances.find((i) => i.yokaiId === defId);
    if (inst) { useYokaiTeamStore.getState().assignToFirstFree('activeParty', inst.instanceId); autoSave(); }
  };

  const recruitAll = () => {
    const roster = useYokaiRosterStore.getState();
    YOKAI_DEFINITIONS.forEach((y) => {
      const inst = roster.instances.find((i) => i.yokaiId === y.id);
      if (!inst) { const id = roster.recruitFromDefinition(y.id, 'director', lvl); if (id) roster.setLevel(id, lvl); }
      else roster.setLevel(inst.instanceId, lvl);
      useFriendshipStore.getState().markRecruited(y.id);
    });
    useCodexStore.getState().setUnlockedYokaiIds(YOKAI_DEFINITIONS.map((y) => y.id));
    autoSave();
  };

  return (
    <section className="space-y-2">
      <div className="flex items-center gap-2">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…" className="flex-1 rounded bg-slate-800 px-2 py-1 text-xs text-slate-100" />
        <label className="flex items-center gap-1 text-xs text-slate-400">Lv <input type="number" min={1} max={99} value={lvl} onChange={(e) => setLvl(parseInt(e.target.value, 10) || 1)} className="w-14 rounded bg-slate-800 px-1.5 py-0.5 text-right text-slate-100" /></label>
        <Btn tone="emerald" onClick={recruitAll}>Recruit all</Btn>
      </div>
      <div className="max-h-72 space-y-0.5 overflow-y-auto pr-1">
        {list.map((y) => {
          const inst = instanceFor(y.id);
          return (
            <div key={y.id} className="flex items-center gap-2 rounded bg-slate-900/50 px-2 py-1 text-xs">
              <span className="flex-1 truncate">{y.commonEnglishName || y.chineseNameTW} {inst && <span className="text-emerald-400">· Lv {inst.level}</span>}</span>
              <Btn tone={inst ? 'slate' : 'emerald'} onClick={() => recruit(y.id)}>{inst ? `Set Lv${lvl}` : 'Recruit'}</Btn>
              <Btn onClick={() => toParty(y.id)} disabled={!inst}>+Party</Btn>
            </div>
          );
        })}
      </div>
    </section>
  );
};

// ── Friendship / Codex ────────────────────────────────────────────────────
const SocialSection = () => {
  const friendship = useFriendshipStore((s) => s.friendship);
  const unlocked = useCodexStore((s) => s.unlockedYokaiIds);
  const [query, setQuery] = useState('');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return YOKAI_DEFINITIONS.filter((y) => !q || y.commonEnglishName.toLowerCase().includes(q) || y.chineseNameTW.toLowerCase().includes(q));
  }, [query]);

  const setFriendship = (id: string, value: number) => {
    const current = useFriendshipStore.getState().getLevel(id);
    useFriendshipStore.getState().addFriendship(id, value - current);
    autoSave();
  };

  return (
    <section className="space-y-2">
      <div className="flex items-center gap-2">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…" className="flex-1 rounded bg-slate-800 px-2 py-1 text-xs text-slate-100" />
        <Btn tone="emerald" onClick={() => { useCodexStore.getState().setUnlockedYokaiIds(YOKAI_DEFINITIONS.map((y) => y.id)); autoSave(); }}>Unlock all codex</Btn>
      </div>
      <p className="text-[11px] text-slate-500">Codex unlocked {unlocked.length} / {YOKAI_DEFINITIONS.length}</p>
      <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
        {list.map((y) => {
          const val = friendship[y.id] ?? 0;
          return (
            <div key={y.id} className="flex items-center gap-2 rounded bg-slate-900/50 px-2 py-1 text-xs">
              <span className="w-28 shrink-0 truncate">{y.commonEnglishName || y.chineseNameTW}</span>
              <input type="range" min={0} max={100} value={val} onChange={(e) => setFriendship(y.id, parseInt(e.target.value, 10))} className="h-1 flex-1 accent-pink-500" />
              <span className="w-8 text-right tabular-nums text-slate-400">{val}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
};

// ── Auto Quest Director (Phase 95) ──────────────────────────────────────────
const QuestDirectorSection = () => {
  const d = useQuestDirectorStore();
  const available = useQuestStore((s) => Object.values(s.quests).filter((q) => q.source === 'generated' && q.status === 'NotStarted').length);
  const activeGen = useQuestStore((s) => Object.values(s.quests).filter((q) => q.source === 'generated' && q.status === 'InProgress').length);
  return (
    <div className="space-y-1.5 rounded bg-slate-900/40 p-2">
      <Head>Auto Quest Director (auto-stock the quest board)</Head>
      <label className="flex items-center gap-2 text-xs text-slate-300">
        <input type="checkbox" checked={d.enabled} onChange={(e) => d.setEnabled(e.target.checked)} className="accent-violet-500" />
        Keep the quest board stocked with enough available quests
      </label>
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
        <label className="flex items-center gap-1">Target available <input type="number" min={0} max={12} value={d.targetAvailable} onChange={(e) => d.setConfig({ targetAvailable: parseInt(e.target.value, 10) || 0 })} className="w-14 rounded bg-slate-800 px-1.5 py-0.5 text-right text-slate-100" /></label>
        <label className="flex items-center gap-1">Check interval (s) <input type="number" min={15} value={d.checkIntervalSec} onChange={(e) => d.setConfig({ checkIntervalSec: parseInt(e.target.value, 10) || 90 })} className="w-16 rounded bg-slate-800 px-1.5 py-0.5 text-right text-slate-100" /></label>
        <label className="flex items-center gap-1"><input type="checkbox" checked={d.useLLM} onChange={(e) => d.setConfig({ useLLM: e.target.checked })} className="accent-violet-500" /> Use LLM (else templates only)</label>
      </div>
      <div className="flex items-center gap-2">
        <Btn tone="emerald" disabled={d.busy} onClick={() => { void refillQuestBoard({ force: true }); }}>{d.busy ? 'Generating…' : '🔄 Refill now'}</Btn>
        <span className="text-[11px] text-slate-500">Available {available} · In progress (generated) {activeGen}</span>
      </div>
    </div>
  );
};

// ── Quests ────────────────────────────────────────────────────────────────
const QUEST_STATUSES: QuestStatus[] = ['NotStarted', 'InProgress', 'Completed', 'Failed'];
const QuestSection = () => {
  const quests = useQuestStore((s) => s.quests);
  const list = Object.values(quests);

  const setStatus = (id: string, status: QuestStatus) => { useQuestStore.getState().setQuestStatuses({ [id]: status }); autoSave(); };
  const setObjective = (qid: string, oid: string, done: boolean) => { useQuestStore.getState().setObjectiveStates({ [qid]: { [oid]: done } }); autoSave(); };

  return (
    <section className="space-y-2">
      <QuestDirectorSection />
      <div className="flex gap-1.5">
        <Btn tone="emerald" onClick={() => { useQuestStore.getState().setQuestStatuses(Object.fromEntries(list.map((q) => [q.id, 'Completed' as QuestStatus]))); autoSave(); }}>Complete all</Btn>
        <Btn tone="amber" onClick={() => { useQuestStore.getState().setQuestStatuses(Object.fromEntries(list.map((q) => [q.id, 'NotStarted' as QuestStatus]))); autoSave(); }}>Reset all</Btn>
      </div>
      <div className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
        {list.map((q) => (
          <div key={q.id} className="rounded bg-slate-900/50 px-2 py-1.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="flex-1 truncate font-semibold text-slate-200">{q.title}</span>
              <select value={q.status} onChange={(e) => setStatus(q.id, e.target.value as QuestStatus)} className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-100">
                {QUEST_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {q.objectives.length > 0 && (
              <div className="mt-1 space-y-0.5 pl-1">
                {q.objectives.map((o) => (
                  <label key={o.id} className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <input type="checkbox" checked={o.isCompleted} onChange={(e) => setObjective(q.id, o.id, e.target.checked)} className="accent-violet-500" />
                    <span className="truncate">{o.description}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

// ── Generation / LLM ──────────────────────────────────────────────────────
const GEN_PANELS: { id: PanelId; label: string }[] = [
  { id: 'worldPackGenerator', label: 'World Pack Generator' },
  { id: 'campaignDirector', label: 'Campaign Director' },
  { id: 'yokaiDesigner', label: 'Yokai Designer' },
  { id: 'llmAssistant', label: 'Content Assistant' },
  { id: 'worldPackDebug', label: 'World Pack Debug' },
  { id: 'aiTools', label: 'AI Tools' },
];
const GenerationSection = () => {
  const s = useLLMSettingsStore();
  const openPanel = useUiStore((u) => u.openPanel);
  const closeHub = useUiStore((u) => u.toggleEditorHub);
  const startActivity = useActivityStore((a) => a.startActivity);
  const [url, setUrl] = useState(s.baseUrl);
  const [health, setHealth] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [genMsg, setGenMsg] = useState<string | null>(null);

  const launch = (id: PanelId) => { openPanel(id); closeHub(); };

  const runHealth = async () => {
    setHealth('Checking…');
    try {
      const h = await checkLLMHealth();
      setHealth(h.available ? `✅ ${h.modelName} · ${h.latencyMs ?? '?'}ms · ${h.serverUrl}` : `❌ ${h.error ?? 'unavailable'}`);
    } catch (e) {
      setHealth(`❌ ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const generateNow = async () => {
    setBusy(true); setGenMsg('Generating… (the local model may take a moment)');
    try {
      const r = await generateAndApplyNextRegion({ populateYokai: s.populateYokai, yokaiLimit: s.yokaiLimit });
      setGenMsg(`${r.ok ? '✅' : '⚠️'} ${r.message}${r.newAreaNames?.length ? ` · ${r.newAreaNames.join(', ')}` : ''}`);
      if (r.applied) autoSave();
    } catch (e) {
      setGenMsg(`❌ ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-3">
      <div className="space-y-1.5">
        <Head>LLM backend</Head>
        <div className="flex items-center gap-2 text-xs">
          <input value={url} onChange={(e) => setUrl(e.target.value)} className="flex-1 rounded bg-slate-800 px-2 py-1 text-slate-100" placeholder="/api/llm" />
          <Btn tone="violet" onClick={() => s.setBaseUrl(url)}>Save URL</Btn>
          <Btn onClick={runHealth}>Health</Btn>
        </div>
        {health && <p className="rounded bg-slate-900/60 px-2 py-1 text-[11px] text-slate-300">{health}</p>}
      </div>

      {/* Phase 97: global LLM takeover */}
      <div className="space-y-1.5 rounded-lg border border-violet-700/40 bg-violet-950/20 p-2">
        <div className="flex items-center gap-2">
          <Head>🤖 Full LLM Takeover</Head>
          <span className="ml-auto text-[11px] font-semibold">
            {!s.takeover ? <span className="text-slate-500">⚪ Disabled</span> : s.online ? <span className="text-emerald-400">🟢 Online</span> : <span className="text-red-400">🔴 Offline (using fallback)</span>}
          </span>
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-200">
          <input type="checkbox" checked={s.takeover} onChange={(e) => s.setTakeover(e.target.checked)} className="accent-violet-500" />
          When on, as long as the backend is online, all quests / dialogue / battles / activities / world generation are driven live by the local model
        </label>
        <p className="text-[10px] leading-relaxed text-slate-500">The local Qwen is slow → dialogue shows "…" first, then the generated content; dialogues carrying mechanics (quests/door locks) are kept as-is and never replaced; when the backend is offline it falls back to existing fallback/static content.</p>
      </div>

      <div className="space-y-1.5">
        <Head>Autonomous world generation</Head>
        <label className="flex items-center gap-2 text-xs text-slate-300">
          <input type="checkbox" checked={s.autoGenerate} onChange={(e) => s.setAutoGenerate(e.target.checked)} className="accent-violet-500" />
          Auto-generate the next area (every N seconds)
        </label>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <label className="flex items-center gap-1">Interval (s) <input type="number" min={30} value={s.intervalSec} onChange={(e) => s.setIntervalSec(parseInt(e.target.value, 10) || 180)} className="w-16 rounded bg-slate-800 px-1.5 py-0.5 text-right text-slate-100" /></label>
          <label className="flex items-center gap-1">Yokai limit <input type="number" min={0} max={20} value={s.yokaiLimit} onChange={(e) => s.setYokaiLimit(parseInt(e.target.value, 10) || 0)} className="w-14 rounded bg-slate-800 px-1.5 py-0.5 text-right text-slate-100" /></label>
          <label className="flex items-center gap-1"><input type="checkbox" checked={s.populateYokai} onChange={(e) => s.setPopulateYokai(e.target.checked)} className="accent-violet-500" /> Generate native yokai</label>
        </div>
        <Btn tone="emerald" disabled={busy} onClick={generateNow}>{busy ? 'Generating…' : '⚙ Generate next area now'}</Btn>
        {genMsg && <p className="rounded bg-slate-900/60 px-2 py-1 text-[11px] text-slate-300">{genMsg}</p>}
      </div>

      <div className="space-y-1.5">
        <Head>Generation panels</Head>
        <div className="flex flex-wrap gap-1.5">
          {GEN_PANELS.map((p) => <Btn key={p.id} onClick={() => launch(p.id)}>{p.label}</Btn>)}
        </div>
      </div>

      <div className="space-y-1.5">
        <Head>Mini-games</Head>
        <div className="flex flex-wrap gap-1.5">
          {Object.values(ACTIVITY_DEFINITIONS).map((a) => (
            <Btn key={a.id} onClick={() => { startActivity(a.id); closeHub(); }}>▶ {a.title}</Btn>
          ))}
        </div>
      </div>

      <AmbientMiniGamesSection />
    </section>
  );
};

// ── Ambient mini-game auto-trigger (Phase 94) ─────────────────────────────────
const TRIGGER_TYPE_LABELS: { id: ActivityTriggerType; label: string }[] = [
  { id: 'random', label: 'random' },
  { id: 'scheduled', label: 'scheduled' },
  { id: 'debug', label: 'debug' },
  { id: 'quest', label: 'quest' },
  { id: 'interaction', label: 'interaction' },
];
const AmbientMiniGamesSection = () => {
  const a = useActivityAutoStore();
  return (
    <div className="space-y-1.5">
      <Head>Ambient mini-games (auto-trigger)</Head>
      <label className="flex items-center gap-2 text-xs text-slate-300">
        <input type="checkbox" checked={a.enabled} onChange={(e) => a.setEnabled(e.target.checked)} className="accent-violet-500" />
        Randomly trigger mini-games during play (shows a start prompt; accept/cancel)
      </label>
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
        <label className="flex items-center gap-1">Check interval (s) <input type="number" min={10} value={a.checkIntervalSec} onChange={(e) => a.setConfig({ checkIntervalSec: parseInt(e.target.value, 10) || 60 })} className="w-16 rounded bg-slate-800 px-1.5 py-0.5 text-right text-slate-100" /></label>
        <label className="flex items-center gap-1">Min gap (s) <input type="number" min={0} value={a.minGapSec} onChange={(e) => a.setConfig({ minGapSec: parseInt(e.target.value, 10) || 0 })} className="w-16 rounded bg-slate-800 px-1.5 py-0.5 text-right text-slate-100" /></label>
        <label className="flex items-center gap-1">Chance <input type="number" min={0} max={1} step={0.05} value={a.spawnChance} onChange={(e) => a.setConfig({ spawnChance: parseFloat(e.target.value) || 0 })} className="w-16 rounded bg-slate-800 px-1.5 py-0.5 text-right text-slate-100" /></label>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
        <span className="text-slate-500">Triggerable trigger types:</span>
        {TRIGGER_TYPE_LABELS.map((t) => (
          <label key={t.id} className="flex items-center gap-1"><input type="checkbox" checked={a.ambientTriggerTypes.includes(t.id)} onChange={() => a.toggleTriggerType(t.id)} className="accent-violet-500" />{t.label}</label>
        ))}
      </div>
      <p className="text-[10px] leading-relaxed text-slate-500">Rolls once every "check interval"; on success, picks an activity from this area whose trigger type matches, conditions are met, and is off cooldown. Seed/editor activities default to <code>debug</code> type, so they trigger by default.</p>
    </div>
  );
};

export const DirectorTab = () => {
  const [section, setSection] = useState<Section>('player');
  return (
    <div className="space-y-3 text-sm">
      <div className="flex flex-wrap gap-1.5">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setSection(s.id)}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold ${section === s.id ? 'bg-violet-600/30 text-violet-100' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
          >{s.label}</button>
        ))}
      </div>
      {section === 'player' && <PlayerSection />}
      {section === 'roster' && <RosterSection />}
      {section === 'social' && <SocialSection />}
      {section === 'quest' && <QuestSection />}
      {section === 'generation' && <GenerationSection />}
    </div>
  );
};
