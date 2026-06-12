import { X } from 'lucide-react';
import { useUiStore } from '../stores/uiStore';

const isDev = import.meta.env.DEV;

const CORE_KEYS: [string, string][] = [
  ['E', 'Interact'], ['M', 'Map'], ['J', 'Quests'], ['L', 'Daily'],
  ['I', 'Items'], ['P', 'Stats'], ['C', 'Codex'], ['K', 'Events'], ['O', 'Settings'],
];
const YOKAI_KEYS: [string, string][] = [
  ['G', 'Yokai roster'], ['V', 'Team / wheel'], ['F', 'Dispatch'], ['X', 'Boss strategy'], ['H', 'Friends'],
];
// Phase 6g — the ported player-engine actions (bound to free Digit keys; letter keys are taken by panels).
const ACTION_KEYS: [string, string][] = [
  ['1', 'Ability'], ['2', 'Super-boost'], ['3·4·5', 'Super moves'], ['6', 'Swap character'], ['7', 'Transform'],
];
const DEV_KEYS: [string, string][] = [
  ['`', 'AI Tools hub'], ['F2', 'World Pack Gen'], ['F8', 'Spawns'], ['F9', 'Model Studio'],
  ['⇧F9', 'System Health'], ['F10', 'Dev Data'], ['T', 'Time'], ['U', 'Weather'], ['Y', 'Yokai Manager'],
];

const KeyRow = ({ k, label }: { k: string; label: string }) => (
  <div className="flex items-center gap-2 text-sm">
    <kbd className="min-w-7 rounded border border-slate-600 bg-slate-800 px-2 py-0.5 text-center text-xs font-bold text-slate-100">{k}</kbd>
    <span className="text-slate-300">{label}</span>
  </div>
);

// Phase 44 — keybinding reference; hidden by default, toggled from the dock (❔).
export const HintsOverlay = () => {
  const visible = useUiStore((s) => s.hintsVisible);
  const toggleHints = useUiStore((s) => s.toggleHints);
  if (!visible) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={toggleHints}>
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-950/95 p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-50">Controls</h2>
            <p className="text-xs text-slate-400">WASD to move · use the dock below, or these shortcuts.</p>
          </div>
          <button onClick={toggleHints} aria-label="Close" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"><X size={20} /></button>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-4">
          <div>
            <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-cyan-300">Core</div>
            <div className="space-y-1.5">{CORE_KEYS.map(([k, l]) => <KeyRow key={k} k={k} label={l} />)}</div>
            <div className="mb-2 mt-4 text-[10px] font-bold uppercase tracking-wider text-emerald-300">Action</div>
            <div className="space-y-1.5">{ACTION_KEYS.map(([k, l]) => <KeyRow key={k} k={k} label={l} />)}</div>
          </div>
          <div>
            <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-violet-300">Yokai</div>
            <div className="space-y-1.5">{YOKAI_KEYS.map(([k, l]) => <KeyRow key={k} k={k} label={l} />)}</div>
            {isDev && (
              <>
                <div className="mb-2 mt-4 text-[10px] font-bold uppercase tracking-wider text-amber-300">Dev</div>
                <div className="space-y-1.5">{DEV_KEYS.map(([k, l]) => <KeyRow key={k} k={k} label={l} />)}</div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
