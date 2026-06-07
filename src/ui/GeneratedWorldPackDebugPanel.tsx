import { useState } from 'react';
import { AlertTriangle, CheckCircle, Layers, ShieldCheck, XCircle } from 'lucide-react';
import { SAMPLE_WORLD_PACK_DRAFT } from '../data/generated/sampleWorldPackDraft';
import { validateWorldPack } from '../game/generation/worldPackValidator';
import type { GeneratedWorldPackDraft, ValidationReport } from '../types/generatedWorld';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const GeneratedWorldPackDebugPanel = ({ isOpen, onClose }: Props) => {
  const [report, setReport] = useState<ValidationReport | null>(null);
  const [pack] = useState<GeneratedWorldPackDraft>(SAMPLE_WORLD_PACK_DRAFT);

  if (!isOpen) return null;

  const handleValidate = () => setReport(validateWorldPack(pack));

  const contentCounts: [string, number][] = [
    ['Zones', pack.zones.length],
    ['Terrain Patches', pack.terrainPatches.length],
    ['Buildings', pack.buildings.length],
    ['Rooms', pack.rooms.length],
    ['Decorations', pack.decorations.length],
    ['NPCs', pack.npcs.length],
    ['Yokai Spawns', pack.yokaiSpawns.length],
    ['Exploration Points', pack.explorationPoints.length],
    ['Random Events', pack.randomEventTriggers.length],
    ['Quest Drafts', pack.questDrafts.length],
    ['Boss Drafts', pack.bossDrafts.length],
    ['Travel Gates', pack.travelGates.length],
    ['Map Markers', pack.mapMarkers.length],
  ];

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md" onClick={onClose}>
      <div className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-emerald-700/40 bg-slate-950 shadow-2xl" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-gradient-to-r from-emerald-900/25 via-slate-900 to-slate-900 px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 ring-1 ring-emerald-400/30">
              <Layers className="h-5 w-5 text-emerald-300" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-50">World Pack Debug Panel</h2>
              <p className="text-[10px] text-slate-500">
                Developer · F3 · schema validation only — no world apply
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Safety banner */}
        <div className="shrink-0 flex items-center gap-2 border-b border-yellow-800/30 bg-yellow-950/20 px-5 py-1.5">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-yellow-400" />
          <span className="text-[10px] text-yellow-300">
            This panel tests schema validation only.{' '}
            <strong>No content is applied to the game world.</strong>
          </span>
        </div>

        <div className="flex min-h-0 flex-1 overflow-hidden">

          {/* Left: Pack summary */}
          <div className="w-72 shrink-0 overflow-y-auto border-r border-slate-800 p-4">
            <h3 className="mb-3 text-[10px] font-bold uppercase tracking-widest text-emerald-400">
              Sample Pack
            </h3>

            <div className="space-y-2 text-xs">
              <div>
                <span className="text-slate-500">ID: </span>
                <code className="text-slate-300">{pack.id}</code>
              </div>
              <div>
                <span className="text-slate-500">Title: </span>
                <span className="text-slate-200">{pack.title}</span>
              </div>
              <div>
                <span className="text-slate-500">Theme: </span>
                <span className="text-slate-300">{pack.theme}</span>
              </div>
              <div>
                <span className="text-slate-500">Biome: </span>
                <span className="text-slate-300">{pack.biomeType}</span>
              </div>
              <div>
                <span className="text-slate-500">Level: </span>
                <span className="text-slate-300">{pack.recommendedLevel}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-slate-500">Status: </span>
                <span className="rounded bg-yellow-900/30 px-1 text-[10px] text-yellow-300">
                  {pack.contentStatus}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Source: </span>
                <span className="text-slate-300">{pack.metadata.source}</span>
              </div>
            </div>

            <div className="mt-4 space-y-1">
              <h4 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Content Count
              </h4>
              {contentCounts.map(([label, count]) => (
                <div key={label} className="flex justify-between text-[10px] text-slate-400">
                  <span>{label}</span>
                  <span className="font-mono text-slate-300">{count}</span>
                </div>
              ))}
            </div>

            <button
              onClick={handleValidate}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-600 active:bg-emerald-800"
            >
              <ShieldCheck className="h-4 w-4" />
              Validate Pack
            </button>

            {/* Safety notes */}
            {pack.metadata.safetyNotes.length > 0 && (
              <div className="mt-4">
                <h4 className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Safety Notes
                </h4>
                <ul className="space-y-1">
                  {pack.metadata.safetyNotes.map((note, i) => (
                    <li key={i} className="flex gap-1.5 text-[10px] text-slate-400">
                      <span className="mt-px shrink-0 text-yellow-400">•</span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right: Validation report */}
          <div className="flex-1 overflow-y-auto p-4">
            {!report ? (
              <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-slate-800 text-xs text-slate-600">
                Click &ldquo;Validate Pack&rdquo; to run schema validation.
              </div>
            ) : (
              <div className="space-y-4">

                {/* Overall result */}
                <div
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${
                    report.isValid
                      ? 'border-emerald-700/40 bg-emerald-950/20'
                      : 'border-red-700/40 bg-red-950/20'
                  }`}
                >
                  {report.isValid ? (
                    <CheckCircle className="h-5 w-5 shrink-0 text-emerald-400" />
                  ) : (
                    <XCircle className="h-5 w-5 shrink-0 text-red-400" />
                  )}
                  <div>
                    <p
                      className={`font-bold ${report.isValid ? 'text-emerald-300' : 'text-red-300'}`}
                    >
                      {report.isValid ? 'Validation Passed' : 'Validation Failed'}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Score: {report.score}/100 · {report.errors.length} error
                      {report.errors.length !== 1 ? 's' : ''} · {report.warnings.length} warning
                      {report.warnings.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>

                {/* Errors */}
                {report.errors.length > 0 && (
                  <section>
                    <h4 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-red-400">
                      Errors ({report.errors.length})
                    </h4>
                    <div className="space-y-1">
                      {report.errors.map((e) => (
                        <div
                          key={e.issueId}
                          className="rounded border border-red-800/30 bg-red-950/15 px-3 py-2"
                        >
                          <div className="flex items-start gap-2">
                            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                            <div className="min-w-0">
                              <code className="text-[10px] text-red-300">{e.path}</code>
                              <p className="text-xs text-slate-300">{e.message}</p>
                              {e.suggestedFix && (
                                <p className="mt-0.5 text-[10px] italic text-slate-500">
                                  Fix: {e.suggestedFix}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Warnings */}
                {report.warnings.length > 0 && (
                  <section>
                    <h4 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-yellow-400">
                      Warnings ({report.warnings.length})
                    </h4>
                    <div className="space-y-1">
                      {report.warnings.map((w) => (
                        <div
                          key={w.issueId}
                          className="rounded border border-yellow-800/30 bg-yellow-950/15 px-3 py-2"
                        >
                          <div className="flex items-start gap-2">
                            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-yellow-400" />
                            <div className="min-w-0">
                              <code className="text-[10px] text-yellow-300">{w.path}</code>
                              <p className="text-xs text-slate-300">{w.message}</p>
                              {w.suggestedFix && (
                                <p className="mt-0.5 text-[10px] italic text-slate-500">
                                  Fix: {w.suggestedFix}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {report.isValid && report.warnings.length === 0 && (
                  <p className="text-xs text-emerald-400">
                    All checks passed. No issues found.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
