import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useUiStore } from '../stores/uiStore';
import { usePlayerStore } from '../stores/playerStore';
import { useWorldClockStore } from '../stores/worldClockStore';
import { SEED_AREAS } from '../data/areas';
import { startDebugBattle, startBossDebugBattle } from '../game/battle/startEncounterBattle';
import { debugUnlockAll } from '../game/debug/debugUnlockAll';
import { YokaiEditorTab } from './editor/YokaiEditorTab';
import { DirectorTab } from './editor/DirectorTab';
import { ProjectTab } from './editor/ProjectTab';
import { NPCEditorPanel } from './editor/NPCEditorPanel';
import { YokaiPlacementEditor } from './editor/YokaiPlacementEditor';
import { TriggerEditorPanel } from './editor/TriggerEditorPanel';
import { BattleEncounterEditorPanel } from './editor/BattleEncounterEditorPanel';
import { ActivityEditorPanel } from './editor/ActivityEditorPanel';
import { QuestHubPanel } from './editor/QuestHubPanel';
import { QuestGeneratorTab } from './editor/QuestGeneratorTab';
import { EnvironmentEditorPanel } from './editor/EnvironmentEditorPanel';
import { PathsEditorTab } from './editor/PathsEditorTab';
import { IncidentEditorTab } from './editor/IncidentEditorTab';
import { TrafficEditorTab } from './editor/TrafficEditorTab';
import { TrafficScenarioEditor } from './editor/TrafficScenarioEditor';
import { LandmarkEditorTab } from './editor/LandmarkEditorTab';
import { CollectibleEditorTab } from './editor/CollectibleEditorTab';
import { BoostPadEditorTab } from './editor/BoostPadEditorTab';
import { SurfaceEditorTab } from './editor/SurfaceEditorTab';
import { ReactionsEditorTab } from './editor/ReactionsEditorTab';
import { PortalEditorTab } from './editor/PortalEditorTab';
import { MapPointEditorTab } from './editor/MapPointEditorTab';
import { LayoutEditorTab } from './editor/LayoutEditorTab';
import { PoliCharacterEditorTab } from './editor/PoliCharacterEditorTab';
import { ToolEditorTab } from './editor/ToolEditorTab';
import { BoostEditorTab } from './editor/BoostEditorTab';

// Phase A — Editor Hub: a tabbed workspace that will host every system editor
// (yokai/NPC/quest/activity/battle). For now the Debug/Sim tab is fully functional
// (reuses existing debug actions) and the data-editor tabs are stubs for Phases B–C.

type HubTab = 'sim' | 'director' | 'yokai' | 'yokaiSpawn' | 'trigger' | 'encounter' | 'project' | 'npc' | 'quest' | 'activity' | 'environment' | 'paths' | 'incidents' | 'traffic' | 'scenarios' | 'landmarks' | 'collectibles' | 'boostpads' | 'surfaces' | 'reactions' | 'portals' | 'mappoints' | 'layout' | 'characters' | 'tools' | 'boost' | 'questgen';

const TABS: { id: HubTab; label: string; ready: boolean }[] = [
  { id: 'sim', label: '🧪 Debug / Sim', ready: true },
  { id: 'director', label: '👑 Director', ready: true },
  { id: 'yokai', label: '👾 Yokai', ready: true },
  { id: 'yokaiSpawn', label: '🎯 Yokai Spawn', ready: true },
  { id: 'trigger', label: '⚡ Triggers', ready: true },
  { id: 'encounter', label: '⚔ Encounters', ready: true },
  { id: 'project', label: '📦 Project', ready: true },
  { id: 'npc', label: '🧑 NPC / Dialogue', ready: true },
  { id: 'quest', label: '📜 Quest / Item', ready: true },
  { id: 'questgen', label: '🎲 Quest Gen', ready: true },
  { id: 'activity', label: '🎮 Mini-games', ready: true },
  { id: 'environment', label: '🌤 Environment', ready: true },
  { id: 'paths', label: '🛤 Paths', ready: true },
  { id: 'incidents', label: '🚨 Incidents', ready: true },
  { id: 'traffic', label: '🚦 Traffic', ready: true },
  { id: 'scenarios', label: '🎬 Scenarios', ready: true },
  { id: 'landmarks', label: '🗺 Landmarks', ready: true },
  { id: 'collectibles', label: '🟡 Collectibles', ready: true },
  { id: 'boostpads', label: '⚡ Boost Pads', ready: true },
  { id: 'surfaces', label: '🛣 Surfaces', ready: true },
  { id: 'reactions', label: '💥 Reactions', ready: true },
  { id: 'portals', label: '🚪 Portals', ready: true },
  { id: 'mappoints', label: '📍 Map Points', ready: true },
  { id: 'layout', label: '🧱 Layout', ready: true },
  { id: 'characters', label: '🦸 Characters', ready: true },
  { id: 'tools', label: '🛠 Tools', ready: true },
  { id: 'boost', label: '⭐ Boost', ready: true },
];

const Btn = ({ onClick, children, tone = 'slate' }: { onClick: () => void; children: ReactNode; tone?: 'slate' | 'violet' | 'red' | 'amber' }) => {
  const tones: Record<string, string> = {
    slate: 'border-slate-600 bg-slate-800/70 hover:bg-slate-700 text-slate-100',
    violet: 'border-violet-600/50 bg-violet-600/25 hover:bg-violet-600/35 text-violet-100',
    red: 'border-red-700/50 bg-red-700/20 hover:bg-red-700/30 text-red-100',
    amber: 'border-amber-700/50 bg-amber-700/15 hover:bg-amber-700/25 text-amber-100',
  };
  return <button onClick={onClick} className={`rounded-md border px-3 py-1.5 text-sm font-semibold ${tones[tone]}`}>{children}</button>;
};

const SimTab = () => {
  const travelToArea = usePlayerStore((s) => s.travelToArea);
  const currentAreaId = usePlayerStore((s) => s.currentAreaId);
  const timeMinutes = useWorldClockStore((s) => s.timeMinutes);
  const weather = useWorldClockStore((s) => s.weather);
  const [areaId, setAreaId] = useState(currentAreaId);
  const [msg, setMsg] = useState<string | null>(null);

  const hh = String(Math.floor(timeMinutes / 60) % 24).padStart(2, '0');
  const mm = String(Math.floor(timeMinutes % 60)).padStart(2, '0');

  return (
    <div className="space-y-5 text-sm">
      <section>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-violet-300">Teleport</h3>
        <div className="flex items-center gap-2">
          <select value={areaId} onChange={(e) => setAreaId(e.target.value)} className="flex-1 rounded bg-slate-800 px-2 py-1.5 text-sm text-slate-100">
            {SEED_AREAS.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
          <Btn tone="violet" onClick={() => travelToArea(areaId, { x: 0, y: 1, z: 0 })}>Go →</Btn>
        </div>
        <p className="mt-1 text-[11px] text-slate-500">Current: {currentAreaId}</p>
      </section>

      <section>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-violet-300">Battle test</h3>
        <div className="flex flex-wrap gap-2">
          <Btn onClick={() => startDebugBattle(['yokai_roughraff_placeholder', 'yokai_komasan_placeholder', 'yokai_jibanyan_placeholder'])}>⚔ Test battle (3)</Btn>
          <Btn tone="red" onClick={() => startBossDebugBattle()}>👑 Boss battle</Btn>
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-violet-300">World — {hh}:{mm} · {weather}</h3>
        <div className="flex flex-wrap gap-2">
          <Btn onClick={() => useWorldClockStore.getState().advanceTime()}>⏩ Advance time</Btn>
          <Btn onClick={() => useWorldClockStore.getState().cycleWeather()}>🌦 Cycle weather</Btn>
        </div>
      </section>

      <section>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-violet-300">Cheats</h3>
        <Btn tone="amber" onClick={() => setMsg(debugUnlockAll())}>🔓 Unlock everything</Btn>
        {msg && <p className="mt-2 rounded bg-emerald-900/40 px-2 py-1 text-[11px] text-emerald-200">{msg}</p>}
      </section>
    </div>
  );
};

const StubTab = ({ label }: { label: string }) => (
  <div className="flex h-full flex-col items-center justify-center gap-2 py-12 text-center text-slate-400">
    <span className="text-3xl opacity-60">🚧</span>
    <p className="text-sm font-semibold text-slate-300">{label} editor</p>
    <p className="max-w-xs text-xs text-slate-500">Coming in the next phase — this tab will let you edit {label.toLowerCase()} data live (override layer, applies in normal play, bakeable to source).</p>
  </div>
);

export const EditorHubPanel = () => {
  const close = useUiStore((s) => s.toggleEditorHub);
  const [tab, setTab] = useState<HubTab>('sim');
  // Free-move (drag the header) + free-resize (CSS resize handle, bottom-right). Position is React
  // state; size is owned by the browser (CSS resize sets inline width/height, which we don't override).
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const dragRef = useRef<{ ox: number; oy: number } | null>(null);
  useEffect(() => {
    const move = (e: PointerEvent) => { const d = dragRef.current; if (d) setPos({ x: e.clientX - d.ox, y: e.clientY - d.oy }); };
    const up = () => { dragRef.current = null; };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
  }, []);
  const onHeaderDown = (e: React.PointerEvent) => {
    const el = (e.currentTarget as HTMLElement).closest('[data-hub]') as HTMLElement | null;
    if (!el) return;
    const r = el.getBoundingClientRect();
    dragRef.current = { ox: e.clientX - r.left, oy: e.clientY - r.top };
    if (!pos) setPos({ x: r.left, y: r.top });
  };

  return (
    <div
      data-hub
      style={pos ? { left: pos.x, top: pos.y } : undefined}
      className={`pointer-events-auto absolute z-[80] flex h-[82vh] max-h-[96vh] min-h-[18rem] w-[56rem] min-w-[22rem] max-w-[98vw] resize overflow-hidden rounded-2xl border border-violet-700/50 bg-slate-950/97 text-slate-200 shadow-2xl backdrop-blur-sm ${pos ? '' : 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2'}`}
    >
      <div className="flex w-48 shrink-0 flex-col border-r border-slate-800 bg-slate-900/60 p-2">
        <div onPointerDown={onHeaderDown} className="mb-2 cursor-move select-none px-2 pt-1 text-sm font-bold text-violet-100" title="Drag to move">⚙ Editor Hub <span className="text-[9px] font-normal text-slate-500">⠿ drag</span></div>
        {TABS.map((t) => (
          <button
            key={t.id}
            data-testid="hub-tab"
            data-tab-id={t.id}
            onClick={() => setTab(t.id)}
            className={`mb-0.5 flex items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold ${tab === t.id ? 'bg-violet-600/30 text-violet-100' : 'text-slate-300 hover:bg-slate-800'}`}
          >
            <span>{t.label}</span>{!t.ready && <span className="text-[9px] text-slate-500">soon</span>}
          </button>
        ))}
        <div className="mt-auto px-1 pt-2 text-[10px] leading-relaxed text-slate-600">Phase A foundation. More tabs land as each system editor ships.</div>
      </div>
      <div className="relative min-w-0 flex-1 overflow-auto p-4 pr-10">
        <button onClick={close} aria-label="Close" className="absolute right-3 top-3 z-10 rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white">✕</button>
        {tab === 'sim' ? <SimTab /> : tab === 'director' ? <DirectorTab /> : tab === 'yokai' ? <YokaiEditorTab /> : tab === 'project' ? <ProjectTab /> : tab === 'npc' ? <NPCEditorPanel /> : tab === 'yokaiSpawn' ? <YokaiPlacementEditor /> : tab === 'trigger' ? <TriggerEditorPanel /> : tab === 'encounter' ? <BattleEncounterEditorPanel /> : tab === 'activity' ? <ActivityEditorPanel /> : tab === 'quest' ? <QuestHubPanel /> : tab === 'questgen' ? <QuestGeneratorTab /> : tab === 'environment' ? <EnvironmentEditorPanel /> : tab === 'paths' ? <PathsEditorTab /> : tab === 'incidents' ? <IncidentEditorTab /> : tab === 'traffic' ? <TrafficEditorTab /> : tab === 'scenarios' ? <TrafficScenarioEditor /> : tab === 'landmarks' ? <LandmarkEditorTab /> : tab === 'collectibles' ? <CollectibleEditorTab /> : tab === 'boostpads' ? <BoostPadEditorTab /> : tab === 'surfaces' ? <SurfaceEditorTab /> : tab === 'reactions' ? <ReactionsEditorTab /> : tab === 'portals' ? <PortalEditorTab /> : tab === 'mappoints' ? <MapPointEditorTab /> : tab === 'layout' ? <LayoutEditorTab /> : tab === 'characters' ? <PoliCharacterEditorTab /> : tab === 'tools' ? <ToolEditorTab /> : tab === 'boost' ? <BoostEditorTab /> : <StubTab label={TABS.find((t) => t.id === tab)?.label.replace(/^\W+\s*/, '') ?? ''} />}
      </div>
    </div>
  );
};
