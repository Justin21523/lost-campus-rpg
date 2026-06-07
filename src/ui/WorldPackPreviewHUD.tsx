import { CheckCircle, Eye, LogOut, XCircle } from 'lucide-react';
import { useWorldPreviewStore } from '../stores/worldPreviewStore';
import type { PreviewOverlays } from '../stores/worldPreviewStore';

// Phase 51 — DOM overlay shown only while sandbox preview is active. Displays the
// draft label, validation status, per-overlay debug toggles, and an exit button.

const OVERLAY_LABELS: Record<keyof PreviewOverlays, string> = {
  zoneBounds: 'Zone bounds',
  buildingBounds: 'Building bounds',
  roomLabels: 'Room labels',
  npcLabels: 'NPC labels',
  yokaiSpawnLabels: 'Yokai spawn labels',
  eventTriggerLabels: 'Event triggers',
  questMarkers: 'Quest markers',
  travelGates: 'Travel gates',
  floorBounds: 'Floor bounds',
  openings: 'Floor openings',
  stairwells: 'Stairwells',
  landmarks: 'Landmarks',
  terrain: 'Terrain',
  water: 'Water',
};

export const WorldPackPreviewHUD = () => {
  const draft = useWorldPreviewStore((s) => s.draft);
  const overlays = useWorldPreviewStore((s) => s.overlays);
  const toggleOverlay = useWorldPreviewStore((s) => s.toggleOverlay);
  const exitPreview = useWorldPreviewStore((s) => s.exitPreview);

  if (!draft) return null;

  const report = draft.validationReport;

  return (
    <div className="pointer-events-none absolute inset-0 z-40">
      {/* Top banner — draft label + status */}
      <div className="pointer-events-auto absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-indigo-700/40 bg-slate-950/85 px-4 py-2 shadow-2xl backdrop-blur">
        <Eye className="h-4 w-4 text-indigo-300" />
        <div className="leading-tight">
          <p className="text-sm font-bold text-slate-50">{draft.title}</p>
          <p className="text-[10px] text-indigo-300">
            Sandbox Preview · <span className="uppercase">{draft.contentStatus}</span> · NOT applied to world
          </p>
        </div>
      </div>

      {/* Right control card */}
      <div className="pointer-events-auto absolute right-3 top-3 w-60 space-y-3 rounded-xl border border-slate-700/50 bg-slate-950/85 p-3 shadow-2xl backdrop-blur">
        {/* Validation status */}
        <div
          className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 ${
            report
              ? report.isValid
                ? 'border-emerald-700/40 bg-emerald-950/20'
                : 'border-red-700/40 bg-red-950/20'
              : 'border-slate-700/40 bg-slate-900/40'
          }`}
        >
          {report ? (
            report.isValid ? (
              <CheckCircle className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0 text-red-400" />
            )
          ) : (
            <XCircle className="h-4 w-4 shrink-0 text-slate-500" />
          )}
          <div className="leading-tight">
            {report ? (
              <>
                <p className={`text-xs font-bold ${report.isValid ? 'text-emerald-300' : 'text-red-300'}`}>
                  {report.isValid ? 'Validation Passed' : 'Validation Failed'}
                </p>
                <p className="text-[10px] text-slate-400">
                  Score {report.score}/100 · {report.errors.length} err · {report.warnings.length} warn
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-400">Not validated</p>
            )}
          </div>
        </div>

        {/* Debug overlay toggles */}
        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Debug overlays
          </p>
          <div className="space-y-1">
            {(Object.keys(OVERLAY_LABELS) as (keyof PreviewOverlays)[]).map((key) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2 rounded px-1 py-0.5 text-[11px] text-slate-300 hover:bg-slate-800/60"
              >
                <input
                  type="checkbox"
                  checked={overlays[key]}
                  onChange={() => toggleOverlay(key)}
                  className="h-3 w-3 accent-indigo-500"
                />
                {OVERLAY_LABELS[key]}
              </label>
            ))}
          </div>
        </div>

        <button
          onClick={exitPreview}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-700/80 px-3 py-2 text-xs font-semibold text-white hover:bg-red-600"
        >
          <LogOut className="h-4 w-4" /> Exit Preview
        </button>

        <p className="text-center text-[9px] text-slate-600">WASD to move · drag mouse to rotate view</p>
      </div>
    </div>
  );
};
