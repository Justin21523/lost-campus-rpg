import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Compass,
  Download,
  Eye,
  Layers,
  Loader2,
  PackagePlus,
  PawPrint,
  Rocket,
  Save,
  ShieldCheck,
  ThumbsUp,
  Trash2,
  Undo2,
  XCircle,
} from 'lucide-react';
import { validateWorldPack } from '../game/generation/worldPackValidator';
import { validateIndoorLevel } from '../game/generation/indoorLevelValidator';
import { validateOutdoorRegion } from '../game/generation/outdoorRegionValidator';
import { useGeneratedContentStore } from '../stores/generatedContentStore';
import { useWorldPreviewStore } from '../stores/worldPreviewStore';
import { useUiStore } from '../stores/uiStore';
import { useGeneratorFormStore } from '../stores/generatorFormStore';
import type { GenMode } from '../stores/generatorFormStore';
import { buildWorldContentSummary, formatWorldSummaryForPrompt, findContinuityCollisions } from '../game/generation/worldMemory';
import { populatePackYokai } from '../game/generation/yokaiDesigner';
import { generateWorldPack, generateIndoorLevel, generateOutdoorRegion } from '../services/llmService';
import type { ValidationReport } from '../types/generatedWorld';
import type { AnyGeneratedDraft } from '../types/generatedDraft';
import { draftKind } from '../types/generatedDraft';
import type { IndoorLevelDraft } from '../types/indoorLevel';
import type { OutdoorRegionDraft } from '../types/outdoorRegion';
import type { GeneratedWorldPackDraft } from '../types/generatedWorld';
import { OUTDOOR_BIOMES } from '../types/outdoorRegion';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const BIOME_OPTIONS = [
  'campus', 'coastal', 'forest', 'shrine', 'rooftop',
  'underground', 'park', 'urban', 'classroom', 'library',
] as const;

const INDOOR_BUILDING_TYPES = [
  'school_building', 'old_library', 'airport_terminal', 'port_warehouse',
  'research_facility', 'underground_passage', 'shopping_mall', 'generic',
] as const;
const SIZE_OPTIONS = ['small', 'medium', 'large'] as const;
const DENSITY_OPTIONS = ['sparse', 'medium', 'dense'] as const;

// Phase: selection-first generation — the prompt is OPTIONAL. Quick-theme presets fill it with
// one click, and if it's left blank we auto-build a sensible prompt from the chosen selections.
const QUICK_THEMES: { label: string; prompt: string }[] = [
  { label: '— Quick theme (optional) —', prompt: '' },
  { label: 'Haunted shrine grove', prompt: 'A quiet shrine surrounded by a misty grove, with hidden yokai, a caretaker NPC, and one exploration quest to cleanse a cursed lantern.' },
  { label: 'Abandoned classroom wing', prompt: 'A sealed-off classroom wing full of restless school spirits, a lone janitor NPC, scattered clues, and a quest to find a lost class register.' },
  { label: 'Misty forest path', prompt: 'A winding forest path under thick fog, with shy forest yokai, a ranger NPC, a small rest spot, and a quest to follow glowing footprints.' },
  { label: 'Rooftop garden at dusk', prompt: 'A hidden rooftop garden glowing at dusk, with playful sky yokai, a gardener NPC, and a quest to return a runaway paper crane.' },
  { label: 'Underground tunnel network', prompt: 'A maze of old underground tunnels with echoing yokai, a wary explorer NPC, locked gates, and a quest to map a safe route.' },
  { label: 'Seaside festival night', prompt: 'A coastal festival ground at night with lantern yokai, a stall-keeper NPC, mini-games, and a quest to relight the festival flames.' },
];

// When no prompt is typed, derive one from the current selections so generation always works.
function buildAutoPrompt(mode: GenMode, biome: string, level: number, size: string, density: string, building: string, theme: string): string {
  if (mode === 'indoor') return `Generate a ${size} ${building.replace(/_/g, ' ')} interior with a ${theme} theme for level ${level} players: several connected rooms, an NPC, some yokai, and one exploration point.`;
  if (mode === 'outdoor') return `Generate a ${size}, ${density}-density ${biome} outdoor region for level ${level} players: a few zones, landmarks and paths, an NPC, hidden yokai, and one exploration quest.`;
  return `Generate a ${biome} side-area for level ${level} players: a few connected zones, an NPC, hidden yokai, an exploration point, and one short quest.`;
}

const EXISTING_WORLD_DEFAULT =
  'area_central_courtyard (Central Courtyard), area_old_library_entrance (Old Library Entrance), ' +
  'area_school_rooftop (School Rooftop), area_shrine_path (Shrine Path), ' +
  'area_forest_edge (Forest Edge), area_school_entrance (School Entrance), ' +
  'area_main_gate (Main Gate), area_student_plaza (Student Plaza)';

type TabId = 'raw' | 'draft' | 'validation';

// ── Small helpers ─────────────────────────────────────────────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</label>
      {children}
    </div>
  );
}

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
    >
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
  );
}

function StatusBadge({ status }: { status: string }) {
  const cls =
    status === 'applied'
      ? 'bg-amber-900/30 text-amber-300'
      : status === 'validated' || status === 'approved'
        ? 'bg-emerald-900/30 text-emerald-300'
        : status === 'rejected'
          ? 'bg-red-900/30 text-red-300'
          : 'bg-yellow-900/30 text-yellow-300';
  return <span className={`rounded px-1.5 py-px text-[9px] font-bold uppercase ${cls}`}>{status}</span>;
}

function countsFor(draft: AnyGeneratedDraft): [string, number][] {
  const k = draftKind(draft);
  if (k === 'indoor') {
    const d = draft as IndoorLevelDraft;
    return [
      ['Floors', d.floors.length],
      ['Floor Openings', d.floorOpenings.length],
      ['Stairwells', d.stairwells.length],
      ['Rooms', d.rooms.length],
      ['Hallways', d.hallways.length],
      ['NPCs', d.npcs.length],
      ['Yokai Spawns', d.yokaiSpawns.length],
      ['Exploration Pts', d.explorationPoints.length],
      ['Random Events', d.randomEvents.length],
      ['Travel Gates', d.travelGates.length],
    ];
  }
  if (k === 'outdoor') {
    const d = draft as OutdoorRegionDraft;
    return [
      ['Zones', d.zones.length],
      ['Landmarks', d.landmarks.length],
      ['Elevation', d.elevationAreas.length],
      ['Roads/Paths', d.roads.length + d.paths.length],
      ['Water', d.waterAreas.length],
      ['Bridges', d.bridges.length],
      ['NPCs', d.npcs.length],
      ['Yokai Spawns', d.yokaiSpawns.length],
      ['Exploration Pts', d.explorationPoints.length],
      ['Random Events', d.randomEventTriggers.length],
      ['Travel Gates', d.travelGates.length],
    ];
  }
  const d = draft as GeneratedWorldPackDraft;
  return [
    ['Zones', d.zones.length],
    ['Buildings', d.buildings.length],
    ['Rooms', d.rooms.length],
    ['Decorations', d.decorations.length],
    ['NPCs', d.npcs.length],
    ['Yokai Spawns', d.yokaiSpawns.length],
    ['Exploration Pts', d.explorationPoints.length],
    ['Random Events', d.randomEventTriggers.length],
    ['Quest Drafts', d.questDrafts.length],
    ['Travel Gates', d.travelGates.length],
  ];
}

function PackSummary({ draft }: { draft: AnyGeneratedDraft }) {
  const rows = countsFor(draft);
  return (
    <div className="space-y-2">
      <div className="space-y-0.5 text-xs">
        <div><span className="text-slate-500">Kind: </span><span className="text-indigo-300">{draftKind(draft)}</span></div>
        <div><span className="text-slate-500">ID: </span><code className="text-slate-300">{draft.id}</code></div>
        <div><span className="text-slate-500">Title: </span><span className="text-slate-200">{draft.title}</span></div>
        <div><span className="text-slate-500">Biome: </span><span className="text-slate-300">{draft.biomeType}</span></div>
        <div><span className="text-slate-500">Level: </span><span className="text-slate-300">{draft.recommendedLevel}</span></div>
        <div className="flex items-center gap-1">
          <span className="text-slate-500">Status: </span>
          <StatusBadge status={draft.contentStatus} />
        </div>
      </div>
      <p className="text-[10px] leading-relaxed text-slate-400">{draft.description}</p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
        {rows.map(([label, count]) => (
          <div key={label} className="flex justify-between text-[10px] text-slate-500">
            <span>{label}</span>
            <span className="font-mono text-slate-300">{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ValidationReportView({ report }: { report: ValidationReport }) {
  return (
    <div className="space-y-3">
      <div
        className={`flex items-center gap-3 rounded-lg border px-3 py-2 ${
          report.isValid
            ? 'border-emerald-700/40 bg-emerald-950/20'
            : 'border-red-700/40 bg-red-950/20'
        }`}
      >
        {report.isValid
          ? <CheckCircle className="h-4 w-4 shrink-0 text-emerald-400" />
          : <XCircle className="h-4 w-4 shrink-0 text-red-400" />}
        <div>
          <p className={`text-xs font-bold ${report.isValid ? 'text-emerald-300' : 'text-red-300'}`}>
            {report.isValid ? 'Validation Passed' : 'Validation Failed'}
          </p>
          <p className="text-[10px] text-slate-400">
            Score {report.score}/100 · {report.errors.length} error{report.errors.length !== 1 ? 's' : ''} · {report.warnings.length} warning{report.warnings.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {report.errors.map((e) => (
        <div key={e.issueId} className="flex gap-2 rounded border border-red-800/30 bg-red-950/15 px-3 py-2">
          <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
          <div>
            <code className="text-[9px] text-red-300">{e.path}</code>
            <p className="text-[11px] text-slate-300">{e.message}</p>
            {e.suggestedFix && <p className="text-[10px] italic text-slate-500">Fix: {e.suggestedFix}</p>}
          </div>
        </div>
      ))}

      {report.warnings.map((w) => (
        <div key={w.issueId} className="flex gap-2 rounded border border-yellow-800/30 bg-yellow-950/15 px-3 py-2">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-yellow-400" />
          <div>
            <code className="text-[9px] text-yellow-300">{w.path}</code>
            <p className="text-[11px] text-slate-300">{w.message}</p>
            {w.suggestedFix && <p className="text-[10px] italic text-slate-500">Fix: {w.suggestedFix}</p>}
          </div>
        </div>
      ))}

      {report.isValid && report.warnings.length === 0 && (
        <p className="text-xs text-emerald-400">All checks passed. No issues found.</p>
      )}
    </div>
  );
}

// ── Main panel ────────────────────────────────────────────────────────────────

export const LLMWorldPackGeneratorPanel = ({ isOpen, onClose }: Props) => {
  const drafts = useGeneratedContentStore((s) => s.drafts);
  const selectedDraftId = useGeneratedContentStore((s) => s.selectedDraftId);
  const addDraft = useGeneratedContentStore((s) => s.addDraft);
  const updateValidationReport = useGeneratedContentStore((s) => s.updateValidationReport);
  const rejectDraft = useGeneratedContentStore((s) => s.rejectDraft);
  const markApproved = useGeneratedContentStore((s) => s.markApproved);
  const applyPackToRuntime = useGeneratedContentStore((s) => s.applyPackToRuntime);
  const removeAppliedPack = useGeneratedContentStore((s) => s.removeAppliedPack);
  const exportPack = useGeneratedContentStore((s) => s.exportPack);
  const appliedPackIds = useGeneratedContentStore((s) => s.appliedPackIds);
  const approvedDrafts = useGeneratedContentStore((s) => s.approvedDrafts);
  const selectDraft = useGeneratedContentStore((s) => s.selectDraft);
  const clearDrafts = useGeneratedContentStore((s) => s.clearDrafts);
  const enterPreview = useWorldPreviewStore((s) => s.enterPreview);

  // Form state
  // Phase 56: shared form fields live in a store so the Campaign Director can prefill them.
  const mode = useGeneratorFormStore((s) => s.mode);
  const setMode = useGeneratorFormStore((s) => s.setMode);
  const designPrompt = useGeneratorFormStore((s) => s.designPrompt);
  const setDesignPrompt = useGeneratorFormStore((s) => s.setDesignPrompt);
  const targetBiome = useGeneratorFormStore((s) => s.targetBiome);
  const setTargetBiome = useGeneratorFormStore((s) => s.setTargetBiome);
  const recommendedLevel = useGeneratorFormStore((s) => s.recommendedLevel);
  const setRecommendedLevel = useGeneratorFormStore((s) => s.setRecommendedLevel);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [existingWorldSummary, setExistingWorldSummary] = useState('');
  // Indoor form
  const [buildingType, setBuildingType] = useState<string>('old_library');
  const [floorCount, setFloorCount] = useState(2);
  const [indoorTheme, setIndoorTheme] = useState('library');
  // Outdoor form
  const [outdoorBiome, setOutdoorBiome] = useState<string>('mountain');
  // Shared size/density
  const [size, setSize] = useState<string>('medium');
  const [density, setDensity] = useState<string>('medium');

  // Generation state
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rawText, setRawText] = useState<string | null>(null);
  const [currentDraft, setCurrentDraft] = useState<AnyGeneratedDraft | null>(null);
  const [currentReport, setCurrentReport] = useState<ValidationReport | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('draft');
  const [populating, setPopulating] = useState(false);
  const [populateMsg, setPopulateMsg] = useState<string | null>(null);

  const promptRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen && promptRef.current) promptRef.current.focus();
  }, [isOpen]);

  // Phase 55: the LLM context is live world memory by default; the Advanced box
  // overrides it only when non-empty.
  const resolveWorldContext = () =>
    existingWorldSummary.trim() ||
    formatWorldSummaryForPrompt(buildWorldContentSummary()) ||
    EXISTING_WORLD_DEFAULT;

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    setRawText(null);
    setCurrentDraft(null);
    setCurrentReport(null);

    try {
      // Prompt is optional — fall back to an auto-built prompt from the current selections.
      const prompt = designPrompt.trim() || buildAutoPrompt(mode, targetBiome, recommendedLevel, size, density, buildingType, indoorTheme);
      const worldContext = resolveWorldContext();
      let result;
      let report: ValidationReport;
      let draft: AnyGeneratedDraft;

      if (mode === 'indoor') {
        result = await generateIndoorLevel({
          designPrompt: prompt, buildingType, floorCount, theme: indoorTheme,
          size, density, recommendedLevel, existingWorldSummary: worldContext,
        });
        setRawText(result.rawText);
        if (!result.success || !result.parsedDraft) {
          setError(result.errorMessage ?? 'Generation failed — no parsed draft returned.');
          return;
        }
        draft = result.parsedDraft as IndoorLevelDraft;
        report = validateIndoorLevel(draft as IndoorLevelDraft);
      } else if (mode === 'outdoor') {
        result = await generateOutdoorRegion({
          designPrompt: prompt, targetBiome: outdoorBiome, size, density,
          recommendedLevel, existingWorldSummary: worldContext,
        });
        setRawText(result.rawText);
        if (!result.success || !result.parsedDraft) {
          setError(result.errorMessage ?? 'Generation failed — no parsed draft returned.');
          return;
        }
        draft = result.parsedDraft as OutdoorRegionDraft;
        report = validateOutdoorRegion(draft as OutdoorRegionDraft);
      } else {
        result = await generateWorldPack({
          designPrompt: prompt, targetBiome, recommendedLevel, existingWorldSummary: worldContext,
        });
        setRawText(result.rawText);
        if (!result.success || !result.parsedDraft) {
          setError(result.errorMessage ?? 'Generation failed — no parsed draft returned.');
          return;
        }
        draft = result.parsedDraft as GeneratedWorldPackDraft;
        report = validateWorldPack(draft as GeneratedWorldPackDraft);
      }

      // Phase 55: deterministic continuity — flag any reused ids/names as warnings.
      const collisions = findContinuityCollisions(draft);
      if (collisions.length > 0) {
        report = {
          ...report,
          warnings: [...report.warnings, ...collisions],
          score: Math.max(0, report.score - collisions.length * 2),
        };
      }

      setCurrentDraft(draft);
      setCurrentReport(report);
      setActiveTab('draft');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveDraft = () => {
    if (!currentDraft || !currentReport) return;
    const saved = { ...currentDraft, validationReport: currentReport };
    addDraft(saved);
    updateValidationReport(saved.id, currentReport);
  };

  // Persist the in-view draft to the store (if not already there) so status
  // changes (approve/reject) have a record to act on. Returns the draft snapshot.
  const ensureSaved = (): AnyGeneratedDraft | null => {
    if (!currentDraft) return null;
    const snapshot: AnyGeneratedDraft = { ...currentDraft, validationReport: currentReport };
    if (!drafts.some((d) => d.id === currentDraft.id)) {
      addDraft(snapshot);
      if (currentReport) updateValidationReport(currentDraft.id, currentReport);
    }
    return snapshot;
  };

  // Preview uses a snapshot directly — no need for the draft to be saved first.
  const handlePreview = (draft: AnyGeneratedDraft, report?: ValidationReport | null) => {
    enterPreview({ ...draft, validationReport: report ?? draft.validationReport ?? null });
  };

  const handleApprove = () => {
    const saved = ensureSaved();
    if (saved) markApproved(saved.id);
  };

  const handleReject = () => {
    const saved = ensureSaved();
    if (saved) rejectDraft(saved.id);
  };

  const handleApply = () => {
    const saved = ensureSaved();
    if (saved) applyPackToRuntime(saved.id);
  };

  const handleRemove = () => {
    if (currentDraft) removeAppliedPack(currentDraft.id);
  };

  const handlePopulateYokai = async () => {
    if (!currentDraft) return;
    setPopulating(true);
    try {
      const { created, failed, reused, errors } = await populatePackYokai(currentDraft);
      const parts = [`Designed ${created} yokai`];
      if (reused) parts.push(`${reused} shared`);
      if (failed) parts.push(`${failed} failed`);
      const detail = errors.length ? ` — ${errors.slice(0, 3).join('; ')}` : '';
      setPopulateMsg(`${parts.join(', ')}.${detail} Re-enter the zone to see them as real, fightable yokai.`);
    } catch (e) {
      setPopulateMsg(e instanceof Error ? e.message : String(e));
    } finally {
      setPopulating(false);
    }
  };

  const handleExport = (id: string) => {
    const json = exportPack(id) ?? (currentDraft ? JSON.stringify(currentDraft, null, 2) : null);
    if (!json) return;
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedDraft = drafts.find((d) => d.id === selectedDraftId) ?? null;

  // Canonical status for the in-view draft (store wins over the local snapshot).
  const currentIsValid = !!(currentReport?.isValid ?? currentDraft?.validationReport?.isValid);
  const storedCurrent = currentDraft
    ? approvedDrafts.find((d) => d.id === currentDraft.id) ??
      drafts.find((d) => d.id === currentDraft.id) ??
      currentDraft
    : null;
  const currentStatus = storedCurrent?.contentStatus ?? 'draft';
  const currentApplied = currentDraft ? appliedPackIds.includes(currentDraft.id) : false;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md" onClick={onClose}>
      <div className="flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-indigo-700/40 bg-slate-950 shadow-2xl" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-gradient-to-r from-indigo-900/25 via-slate-900 to-slate-900 px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 ring-1 ring-indigo-400/30">
              <PackagePlus className="h-5 w-5 text-indigo-300" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-50">LLM World Pack Generator</h2>
              <p className="text-[10px] text-slate-500">Developer · F2 · drafts only — no world apply</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => useUiStore.getState().togglePanel('yokaiDesigner')}
              className="flex items-center gap-1.5 rounded-lg border border-pink-700/50 bg-pink-700/15 px-2.5 py-1 text-[10px] font-semibold text-pink-300 hover:bg-pink-700/25"
            >
              <PawPrint className="h-3 w-3" /> Yokai
            </button>
            <button
              onClick={() => useUiStore.getState().togglePanel('campaignDirector')}
              className="flex items-center gap-1.5 rounded-lg border border-amber-700/50 bg-amber-700/15 px-2.5 py-1 text-[10px] font-semibold text-amber-300 hover:bg-amber-700/25"
            >
              <Compass className="h-3 w-3" /> Director
            </button>
            <button
              onClick={() => useUiStore.getState().togglePanel('worldMemory')}
              className="flex items-center gap-1.5 rounded-lg border border-cyan-700/50 bg-cyan-700/15 px-2.5 py-1 text-[10px] font-semibold text-cyan-300 hover:bg-cyan-700/25"
            >
              <BookOpen className="h-3 w-3" /> World Memory
            </button>
            <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white">✕</button>
          </div>
        </div>

        {/* Safety banner */}
        <div className="shrink-0 flex items-center gap-2 border-b border-yellow-800/30 bg-yellow-950/20 px-5 py-1.5">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-yellow-400" />
          <span className="text-[10px] text-yellow-300">
            LLM generates <strong>draft content only</strong> — needsReview:true, no auto-apply.
            All new yokai are marked <strong>Speculative</strong>.
          </span>
        </div>

        <div className="flex min-h-0 flex-1 overflow-hidden">

          {/* Left: form + saved drafts */}
          <div className="flex w-72 shrink-0 flex-col border-r border-slate-800">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Mode selector */}
              <div className="flex gap-1 rounded-lg border border-slate-800 bg-slate-900/60 p-1">
                {([
                  ['worldPack', 'World'],
                  ['indoor', 'Indoor'],
                  ['outdoor', 'Outdoor'],
                ] as [GenMode, string][]).map(([m, label]) => (
                  <button
                    key={m}
                    onClick={() => setMode(m)}
                    className={`flex-1 rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wide transition-colors ${
                      mode === m ? 'bg-indigo-700 text-white' : 'text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Quick-theme presets — one click fills the prompt (purely optional) */}
              <Field label="Quick theme (optional)">
                <Select
                  value=""
                  onChange={(label) => { const p = QUICK_THEMES.find((t) => t.label === label)?.prompt; if (p) setDesignPrompt(p); }}
                  options={QUICK_THEMES.map((t) => t.label)}
                />
              </Field>

              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Design Prompt (optional)
                </label>
                <textarea
                  ref={promptRef}
                  value={designPrompt}
                  onChange={(e) => setDesignPrompt(e.target.value)}
                  placeholder='Leave blank to auto-build from your selections, or type / pick a quick theme above.'
                  rows={4}
                  className="w-full resize-none rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-200 placeholder-slate-600 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {mode === 'worldPack' && (
                <Field label="Biome">
                  <Select value={targetBiome} onChange={setTargetBiome} options={[...BIOME_OPTIONS]} />
                </Field>
              )}

              {mode === 'indoor' && (
                <>
                  <Field label="Building Type">
                    <Select value={buildingType} onChange={setBuildingType} options={[...INDOOR_BUILDING_TYPES]} />
                  </Field>
                  <Field label="Floors (1–6)">
                    <input
                      type="number" min={1} max={6} value={floorCount}
                      onChange={(e) => setFloorCount(Math.max(1, Math.min(6, Number(e.target.value))))}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                    />
                  </Field>
                  <Field label="Theme">
                    <input
                      type="text" value={indoorTheme} onChange={(e) => setIndoorTheme(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                    />
                  </Field>
                </>
              )}

              {mode === 'outdoor' && (
                <Field label="Biome">
                  <Select value={outdoorBiome} onChange={setOutdoorBiome} options={[...OUTDOOR_BIOMES]} />
                </Field>
              )}

              {mode !== 'worldPack' && (
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Size">
                    <Select value={size} onChange={setSize} options={[...SIZE_OPTIONS]} />
                  </Field>
                  <Field label="Density">
                    <Select value={density} onChange={setDensity} options={[...DENSITY_OPTIONS]} />
                  </Field>
                </div>
              )}

              <div>
                <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Recommended Level (1–50)
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={recommendedLevel}
                  onChange={(e) => setRecommendedLevel(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-200 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {/* Advanced — world memory continuity context (Phase 55) */}
              <button
                onClick={() => setShowAdvanced((v) => !v)}
                className="flex w-full items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 hover:text-slate-300"
              >
                {showAdvanced ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
                World Memory Context
              </button>
              {showAdvanced && (
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Existing World (continuity)
                    </label>
                    <button
                      onClick={() => setExistingWorldSummary(formatWorldSummaryForPrompt(buildWorldContentSummary()))}
                      className="rounded px-1.5 py-0.5 text-[9px] font-semibold text-cyan-400 hover:bg-slate-800"
                    >
                      Load current
                    </button>
                  </div>
                  <textarea
                    value={existingWorldSummary}
                    onChange={(e) => setExistingWorldSummary(e.target.value)}
                    rows={4}
                    placeholder="Empty = auto-use live World Memory. Click “Load current” to view/edit it."
                    className="w-full resize-none rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-[10px] text-slate-400 placeholder-slate-600 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={generating}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-700 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {generating
                  ? <><Loader2 className="h-4 w-4 animate-spin" />Generating…</>
                  : <><Layers className="h-4 w-4" />{mode === 'indoor' ? 'Generate Indoor Level' : mode === 'outdoor' ? 'Generate Outdoor Region' : 'Generate Pack'}</>}
              </button>
            </div>

            {/* Saved drafts */}
            {drafts.length > 0 && (
              <div className="shrink-0 border-t border-slate-800 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Saved Drafts ({drafts.length})
                    {appliedPackIds.length > 0 && (
                      <span className="ml-1 text-emerald-400">· {appliedPackIds.length} applied</span>
                    )}
                  </span>
                  <button
                    onClick={clearDrafts}
                    className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] text-slate-500 hover:bg-slate-800 hover:text-red-400"
                  >
                    <Trash2 className="h-3 w-3" /> Clear
                  </button>
                </div>
                <div className="max-h-40 space-y-1 overflow-y-auto">
                  {drafts.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => selectDraft(d.id)}
                      className={`flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-[10px] ${
                        selectedDraftId === d.id
                          ? 'border-indigo-600/50 bg-indigo-900/20 text-indigo-200'
                          : 'border-slate-800 text-slate-400 hover:bg-slate-900'
                      }`}
                    >
                      <span className="min-w-0 flex-1 truncate">{d.title}</span>
                      <StatusBadge status={d.contentStatus} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: results */}
          <div className="flex min-h-0 flex-1 flex-col">

            {/* If a saved draft is selected and it differs from current generation */}
            {selectedDraft && selectedDraft !== currentDraft && (
              <div className="shrink-0 border-b border-indigo-800/30 bg-indigo-950/15 px-5 py-2 flex items-center gap-3">
                <span className="text-[10px] text-indigo-300">
                  Viewing saved draft: <strong>{selectedDraft.title}</strong>
                </span>
                <button
                  onClick={() => { setCurrentDraft(selectedDraft); setCurrentReport(selectedDraft.validationReport); setRawText(null); }}
                  className="rounded px-2 py-0.5 text-[9px] font-semibold bg-indigo-800/30 text-indigo-300 hover:bg-indigo-700/40"
                >
                  Load into view
                </button>
                <button
                  onClick={() => handlePreview(selectedDraft)}
                  className="flex items-center gap-1 rounded px-2 py-0.5 text-[9px] font-semibold bg-sky-800/30 text-sky-300 hover:bg-sky-700/40"
                >
                  <Eye className="h-3 w-3" /> Preview
                </button>
                {selectedDraft.contentStatus === 'draft' && (
                  <button
                    onClick={() => rejectDraft(selectedDraft.id)}
                    className="rounded px-2 py-0.5 text-[9px] font-semibold bg-red-900/20 text-red-400 hover:bg-red-800/30"
                  >
                    Reject
                  </button>
                )}
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="shrink-0 flex items-start gap-2 border-b border-red-800/30 bg-red-950/15 px-5 py-2">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <p className="text-xs text-red-300">{error}</p>
              </div>
            )}

            {currentDraft ? (
              <>
                {/* Tabs */}
                <div className="shrink-0 flex items-center gap-0.5 border-b border-slate-800 px-4 pt-2">
                  {(['draft', 'validation', 'raw'] as TabId[]).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`rounded-t-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                        activeTab === tab
                          ? 'bg-slate-800 text-slate-100'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {tab === 'validation' ? (
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="h-3 w-3" />
                          Validation
                          {currentReport && (
                            <span className={`ml-0.5 rounded px-1 text-[8px] font-bold ${
                              currentReport.isValid ? 'bg-emerald-900/40 text-emerald-400' : 'bg-red-900/40 text-red-400'
                            }`}>
                              {currentReport.score}
                            </span>
                          )}
                        </span>
                      ) : tab === 'draft' ? 'Draft Summary' : 'Raw LLM Output'}
                    </button>
                  ))}

                  <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5">
                    <span className={`text-[9px] ${currentApplied ? 'text-emerald-400' : 'text-slate-600'}`}>
                      {currentApplied ? 'APPLIED to runtime' : 'NOT applied'}
                    </span>
                    <button
                      onClick={() => handlePreview(currentDraft, currentReport)}
                      className="flex items-center gap-1.5 rounded-lg border border-sky-700/50 bg-sky-700/15 px-2.5 py-1 text-[10px] font-semibold text-sky-300 hover:bg-sky-700/25"
                    >
                      <Eye className="h-3 w-3" /> Preview
                    </button>
                    <button
                      onClick={handleSaveDraft}
                      className="flex items-center gap-1.5 rounded-lg border border-indigo-700/50 bg-indigo-700/15 px-2.5 py-1 text-[10px] font-semibold text-indigo-300 hover:bg-indigo-700/25"
                    >
                      <Save className="h-3 w-3" /> Save
                    </button>
                    <button
                      onClick={handleApprove}
                      disabled={!currentIsValid || currentStatus === 'approved' || currentApplied}
                      title={!currentIsValid ? 'Validation must pass before approving' : undefined}
                      className="flex items-center gap-1.5 rounded-lg border border-emerald-700/50 bg-emerald-700/15 px-2.5 py-1 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-700/25 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ThumbsUp className="h-3 w-3" /> Approve
                    </button>
                    <button
                      onClick={handleApply}
                      disabled={currentStatus !== 'approved' || currentApplied}
                      title={currentStatus !== 'approved' ? 'Approve the pack first' : undefined}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-600/50 bg-amber-600/15 px-2.5 py-1 text-[10px] font-semibold text-amber-200 hover:bg-amber-600/25 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Rocket className="h-3 w-3" /> Apply to Runtime
                    </button>
                    <button
                      onClick={handlePopulateYokai}
                      disabled={!currentApplied || populating}
                      title={!currentApplied ? 'Apply the pack first' : 'Design real playable yokai for this pack’s spawns'}
                      className="flex items-center gap-1.5 rounded-lg border border-pink-700/50 bg-pink-700/15 px-2.5 py-1 text-[10px] font-semibold text-pink-300 hover:bg-pink-700/25 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {populating ? <Loader2 className="h-3 w-3 animate-spin" /> : <PawPrint className="h-3 w-3" />} Populate Yokai
                    </button>
                    <button
                      onClick={handleRemove}
                      disabled={!currentApplied}
                      className="flex items-center gap-1.5 rounded-lg border border-orange-700/50 bg-orange-900/15 px-2.5 py-1 text-[10px] font-semibold text-orange-300 hover:bg-orange-800/25 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Undo2 className="h-3 w-3" /> Remove
                    </button>
                    <button
                      onClick={() => handleExport(currentDraft.id)}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-600/50 bg-slate-700/15 px-2.5 py-1 text-[10px] font-semibold text-slate-300 hover:bg-slate-700/25"
                    >
                      <Download className="h-3 w-3" /> Export JSON
                    </button>
                    <button
                      onClick={handleReject}
                      disabled={currentApplied}
                      className="flex items-center gap-1.5 rounded-lg border border-red-800/50 bg-red-900/15 px-2.5 py-1 text-[10px] font-semibold text-red-300 hover:bg-red-800/25 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <XCircle className="h-3 w-3" /> Reject
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  {populateMsg && (
                    <div className="mb-3 rounded-lg border border-pink-700/40 bg-pink-950/20 px-3 py-2 text-xs text-pink-200">
                      🐾 {populateMsg}
                    </div>
                  )}
                  {activeTab === 'draft' && <PackSummary draft={currentDraft} />}
                  {activeTab === 'validation' && currentReport && (
                    <ValidationReportView report={currentReport} />
                  )}
                  {activeTab === 'raw' && rawText !== null && (
                    <pre className="whitespace-pre-wrap break-all rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-[10px] leading-relaxed text-slate-400">
                      {rawText}
                    </pre>
                  )}
                  {activeTab === 'raw' && rawText === null && (
                    <p className="text-xs text-slate-600">Raw text not available for saved drafts.</p>
                  )}
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
                {generating ? (
                  <>
                    <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
                    <p className="text-sm text-slate-400">Asking LLM to design a new zone…</p>
                    <p className="text-xs text-slate-600">This may take 10–60 seconds depending on the model.</p>
                  </>
                ) : (
                  <>
                    <Layers className="h-10 w-10 text-slate-700" />
                    <p className="text-sm text-slate-500">Pick a biome (and optionally a quick theme), then click Generate. The prompt is optional.</p>
                    <p className="text-xs text-slate-700">
                      Results will show a draft summary, validation report, and raw LLM output.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
