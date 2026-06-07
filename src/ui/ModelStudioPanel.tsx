import { X } from 'lucide-react';
import { getModelCoverage } from '../data/modelUsage';
import { openModelStudioWindow } from '../studio/openStudioWindow';

const COVERAGE = getModelCoverage();

interface ModelStudioPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

// Phase 87 — the Model Studio is now a Blender-like editor in its own window. This
// in-game panel is just a launcher (no <Canvas> here, so it never creates an extra
// WebGL context). Open the full editor with F9 or the button below.
export const ModelStudioPanel = ({ isOpen, onClose }: ModelStudioPanelProps) => {
  if (!isOpen) return null;
  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md rounded-xl border border-violet-700/50 bg-slate-950 p-6 text-slate-200 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-violet-100">🛠 Model Studio</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"><X size={18} /></button>
        </div>
        <p className="text-sm text-slate-300">
          The Model Studio opens as a full Blender-like editor in its own window — orbit the viewport,
          move/rotate/scale with gizmos (W/E/R), and tune every model. Saved changes apply live in-game.
        </p>
        <div className="mt-3 text-xs text-slate-400">
          Scene-model coverage: <span className={COVERAGE.unused.length === 0 ? 'text-emerald-300' : 'text-amber-300'}>{COVERAGE.used}/{COVERAGE.total}{COVERAGE.unused.length ? ` · ${COVERAGE.unused.length} unused` : ' · all used'}</span>
        </div>
        <button
          onClick={() => { openModelStudioWindow(); onClose(); }}
          className="mt-5 w-full rounded-lg border border-violet-600/50 bg-violet-600/25 px-4 py-3 text-sm font-bold text-violet-100 hover:bg-violet-600/35"
        >
          ↗ Open Model Studio (new window) · F9
        </button>
      </div>
    </div>
  );
};
