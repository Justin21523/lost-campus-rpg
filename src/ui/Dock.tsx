import type { ReactNode } from 'react';
import {
  Backpack, BookOpen, CalendarCheck, Database, Download, FlaskConical, Gauge, HelpCircle,
  Map as MapIcon, Save, ScrollText, Settings, Skull, Sparkles, Swords, Truck, Users, Bug, Bell, Wand2, LayoutGrid, MonitorCog, Ghost, HardDriveDownload, Stethoscope,
} from 'lucide-react';
import { useUiStore, type PanelId } from '../stores/uiStore';
import { useSaveStore } from '../stores/saveStore';

const isDev = import.meta.env.DEV;

interface DockItem {
  id: PanelId;
  label: string;
  icon: ReactNode;
}

const CORE: DockItem[] = [
  { id: 'map', label: 'Map', icon: <MapIcon className="h-5 w-5" /> },
  { id: 'quests', label: 'Quests', icon: <ScrollText className="h-5 w-5" /> },
  { id: 'daily', label: 'Daily', icon: <CalendarCheck className="h-5 w-5" /> },
  { id: 'inventory', label: 'Items', icon: <Backpack className="h-5 w-5" /> },
  { id: 'stats', label: 'Stats', icon: <Gauge className="h-5 w-5" /> },
  { id: 'codex', label: 'Codex', icon: <BookOpen className="h-5 w-5" /> },
];

const YOKAI: DockItem[] = [
  { id: 'yokaiPicker', label: 'Play as Yokai (Q)', icon: <Ghost className="h-5 w-5 text-fuchsia-300" /> },
  { id: 'roster', label: 'Yokai', icon: <Users className="h-5 w-5" /> },
  { id: 'team', label: 'Team', icon: <Swords className="h-5 w-5" /> },
  { id: 'battleDeploy', label: 'Deploy', icon: <LayoutGrid className="h-5 w-5" /> },
  { id: 'dispatch', label: 'Dispatch', icon: <Truck className="h-5 w-5" /> },
  { id: 'boss', label: 'Boss', icon: <Skull className="h-5 w-5" /> },
  { id: 'friendship', label: 'Friends', icon: <Sparkles className="h-5 w-5" /> },
];

const SYSTEM: DockItem[] = [
  { id: 'eventLog', label: 'Events', icon: <Bell className="h-5 w-5" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="h-5 w-5" /> },
];

const DEV: DockItem[] = [
  { id: 'systemHealth', label: 'System Health (⇧F9)', icon: <Stethoscope className="h-5 w-5 text-cyan-300" /> },
  { id: 'aiTools', label: 'AI Tools', icon: <Wand2 className="h-5 w-5" /> },
  { id: 'manager', label: 'Yokai Mgr', icon: <Database className="h-5 w-5" /> },
  { id: 'modelStudio', label: 'Model Studio', icon: <FlaskConical className="h-5 w-5" /> },
  { id: 'spawnDebug', label: 'Spawns', icon: <Bug className="h-5 w-5" /> },
  { id: 'devData', label: 'Dev Data', icon: <Database className="h-5 w-5" /> },
  { id: 'contentFiles', label: 'Content Files', icon: <HardDriveDownload className="h-5 w-5" /> },
  { id: 'mapExport', label: 'Map Export', icon: <MapIcon className="h-5 w-5" /> },
  { id: 'graphics', label: 'Graphics', icon: <MonitorCog className="h-5 w-5" /> },
];

const DockButton = ({ item, active, onClick }: { item: DockItem; active: boolean; onClick: () => void }) => (
  <button
    onClick={onClick}
    title={item.label}
    aria-label={item.label}
    className={`group relative flex h-10 w-10 items-center justify-center rounded-lg transition-all ${
      active ? 'bg-cyan-500/25 text-cyan-200 ring-1 ring-cyan-400/60' : 'text-slate-300 hover:bg-slate-700/60 hover:text-white'
    }`}
  >
    {item.icon}
    <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[11px] font-semibold text-slate-100 opacity-0 shadow-lg ring-1 ring-white/10 transition-opacity group-hover:opacity-100">
      {item.label}
    </span>
  </button>
);

const Divider = () => <span className="mx-1 h-7 w-px shrink-0 bg-white/10" />;

const IconAction = ({ label, icon, onClick }: { label: string; icon: ReactNode; onClick: () => void }) => (
  <button
    onClick={onClick}
    title={label}
    aria-label={label}
    className="group relative flex h-10 w-10 items-center justify-center rounded-lg text-slate-300 transition-all hover:bg-slate-700/60 hover:text-white"
  >
    {icon}
    <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[11px] font-semibold text-slate-100 opacity-0 shadow-lg ring-1 ring-white/10 transition-opacity group-hover:opacity-100">
      {label}
    </span>
  </button>
);

// Phase 44 — website-style bottom dock; the primary way to open every panel.
export const Dock = () => {
  const activePanel = useUiStore((s) => s.activePanel);
  const togglePanel = useUiStore((s) => s.togglePanel);
  const toggleHints = useUiStore((s) => s.toggleHints);
  const saveGame = useSaveStore((s) => s.saveGame);

  const renderGroup = (items: DockItem[]) =>
    items.map((it) => (
      <DockButton key={it.id} item={it} active={activePanel === it.id} onClick={() => togglePanel(it.id)} />
    ));

  return (
    <div className="pointer-events-none absolute bottom-3 left-1/2 z-40 -translate-x-1/2">
      <div className="pointer-events-auto flex items-center gap-1 rounded-2xl border border-slate-500/70 bg-slate-900/85 backdrop-blur-md px-2 py-1.5 shadow-2xl">
        {renderGroup(CORE)}
        <Divider />
        {renderGroup(YOKAI)}
        <Divider />
        {renderGroup(SYSTEM)}
        <IconAction label="Quick Save" icon={<Save className="h-5 w-5" />} onClick={saveGame} />
        <IconAction label="Saves" icon={<Download className="h-5 w-5" />} onClick={() => togglePanel('saveSlots')} />
        <IconAction label="Hints" icon={<HelpCircle className="h-5 w-5" />} onClick={toggleHints} />
        {isDev && (
          <>
            <Divider />
            {renderGroup(DEV)}
          </>
        )}
      </div>
    </div>
  );
};
