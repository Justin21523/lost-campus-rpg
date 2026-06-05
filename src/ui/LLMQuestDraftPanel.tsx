import { useState, useMemo } from 'react';
import { AlertTriangle, ScrollText, CheckCircle, XCircle, Download, Sparkles } from 'lucide-react';
import { PanelShell } from './PanelShell';
import { generateQuestDraft } from '../services/llmService';
import type { QuestDraftData, QuestDraftGenerationResult } from '../types/llm';
import type { Quest } from '../types/quest';
import type { QuestCategory } from '../types/yokaiQuest';
import { useProgressionStore } from '../stores/progressionStore';
import { useQuestStore } from '../stores/questStore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

const CAMPUS_AREAS = [
  { id: 'area_central_courtyard', label: 'Central Courtyard' },
  { id: 'area_old_library',       label: 'Old Library' },
  { id: 'area_cafeteria',         label: 'Cafeteria' },
  { id: 'area_school_entrance',   label: 'School Entrance' },
  { id: 'area_gymnasium',         label: 'Gymnasium' },
  { id: 'area_school_rooftop',    label: 'Rooftop Garden' },
  { id: 'area_sports_field',      label: 'Sports Field' },
  { id: 'area_shrine_path',       label: 'Shrine Path' },
  { id: 'area_forest_edge',       label: 'Forest Edge' },
  { id: 'area_back_alley',        label: 'Back Alley' },
] as const;

const CATEGORIES = ['side', 'exploration', 'friendship', 'boss'] as const;
const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;

const DIFFICULTY_COLORS: Record<string, string> = {
  easy:   'text-green-300 border-green-700/40 bg-green-950/30',
  medium: 'text-yellow-300 border-yellow-700/40 bg-yellow-950/30',
  hard:   'text-red-300 border-red-700/40 bg-red-950/30',
};

const CATEGORY_COLORS: Record<string, string> = {
  side:        'text-sky-300 border-sky-700/40 bg-sky-950/30',
  exploration: 'text-violet-300 border-violet-700/40 bg-violet-950/30',
  friendship:  'text-pink-300 border-pink-700/40 bg-pink-950/30',
  boss:        'text-red-300 border-red-700/40 bg-red-950/30',
};

const OBJ_TYPE_COLOR: Record<string, string> = {
  talkToNPC:          'text-sky-300 border-sky-700/40 bg-sky-950/30',
  collectItem:        'text-yellow-300 border-yellow-700/40 bg-yellow-950/30',
  visitArea:          'text-emerald-300 border-emerald-700/40 bg-emerald-950/30',
  inspectObject:      'text-violet-300 border-violet-700/40 bg-violet-950/30',
  discoverYokai:      'text-orange-300 border-orange-700/40 bg-orange-950/30',
  recruitYokai:       'text-pink-300 border-pink-700/40 bg-pink-950/30',
  defeatYokai:        'text-red-300 border-red-700/40 bg-red-950/30',
  completeDispatchTask:'text-amber-300 border-amber-700/40 bg-amber-950/30',
  unlockDoor:         'text-slate-300 border-slate-600/40 bg-slate-900/30',
  triggerEvent:       'text-indigo-300 border-indigo-700/40 bg-indigo-950/30',
};

function Badge({ label, colorCls }: { label: string; colorCls: string }) {
  return (
    <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${colorCls}`}>
      {label}
    </span>
  );
}

function DraftCard({
  draft,
  accepted,
  onAccept,
  onExport,
}: {
  draft: QuestDraftData;
  accepted: boolean;
  onAccept: () => void;
  onExport: () => void;
}) {
  return (
    <div className="rounded border border-amber-700/30 bg-amber-950/10 p-3 space-y-2">
      {/* Header */}
      <div className="flex flex-wrap items-start gap-1.5">
        <span className="flex-1 text-sm font-bold text-white leading-tight">{draft.title}</span>
        <Badge
          label={draft.category}
          colorCls={CATEGORY_COLORS[draft.category] ?? 'text-slate-300 border-slate-600/40 bg-slate-900/30'}
        />
        <Badge
          label={draft.estimatedDifficulty}
          colorCls={DIFFICULTY_COLORS[draft.estimatedDifficulty] ?? 'text-slate-300 border-slate-600/40 bg-slate-900/30'}
        />
        <Badge label={`Lv.${draft.requiredPlayerLevel}+`} colorCls="text-slate-300 border-slate-600/40 bg-slate-900/30" />
        <Badge label="needsReview" colorCls="text-yellow-400 border-yellow-700/40 bg-yellow-950/30" />
      </div>

      {/* Description */}
      <p className="text-xs text-slate-300 leading-relaxed">{draft.description}</p>

      {/* Objectives */}
      <div>
        <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-amber-400">Objectives</p>
        <ul className="space-y-1">
          {draft.objectives.map((obj, i) => (
            <li key={i} className="flex items-start gap-1.5">
              <Badge
                label={obj.type}
                colorCls={OBJ_TYPE_COLOR[obj.type] ?? 'text-slate-300 border-slate-600/40 bg-slate-900/30'}
              />
              <span className="text-[11px] text-slate-300 leading-tight">{obj.description}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Meta */}
      {(draft.rewards.length > 0 || draft.relatedYokaiIds.length > 0 || draft.tags.length > 0) && (
        <div className="grid grid-cols-3 gap-1 font-mono text-[9px] text-slate-500">
          {draft.rewards.length > 0 && (
            <>
              <span>Rewards</span>
              <span className="col-span-2 text-slate-400">{draft.rewards.join(', ')}</span>
            </>
          )}
          {draft.relatedYokaiIds.length > 0 && (
            <>
              <span>Yokai</span>
              <span className="col-span-2 text-slate-400">{draft.relatedYokaiIds.join(', ')}</span>
            </>
          )}
          {draft.tags.length > 0 && (
            <>
              <span>Tags</span>
              <span className="col-span-2 text-slate-400">{draft.tags.join(', ')}</span>
            </>
          )}
          {draft.startingNPCId && (
            <>
              <span>Start NPC</span>
              <span className="col-span-2 text-slate-400">{draft.startingNPCId}</span>
            </>
          )}
        </div>
      )}

      {/* Proposed new content warning */}
      {draft.proposedNewContent && draft.proposedNewContent.length > 0 && (
        <div className="flex items-start gap-1.5 rounded border border-orange-700/40 bg-orange-950/20 px-2 py-1.5 text-[10px] text-orange-300">
          <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
          <span>
            Proposes new content not in game data:{' '}
            <strong>{draft.proposedNewContent.join(', ')}</strong>
          </span>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-0.5">
        {accepted ? (
          <span className="flex items-center gap-1 rounded-md border border-emerald-700/40 bg-emerald-950/30 px-3 py-1.5 text-[11px] font-semibold text-emerald-400">
            <CheckCircle className="h-3.5 w-3.5" />
            Added to QuestPanel — press J
          </span>
        ) : (
          <button
            onClick={onAccept}
            className="flex items-center gap-1 rounded-md bg-emerald-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-600"
          >
            <CheckCircle className="h-3.5 w-3.5" />
            Accept to Runtime
          </button>
        )}
        <button
          onClick={onExport}
          className="flex items-center gap-1 rounded-md bg-slate-700 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-600"
        >
          <Download className="h-3.5 w-3.5" />
          Export JSON
        </button>
      </div>
    </div>
  );
}

export const LLMQuestDraftPanel = ({ isOpen, onClose }: Props) => {
  const playerLevel = useProgressionStore((s) => s.level);
  const quests      = useQuestStore((s) => s.quests);

  const activeQuestIds = useMemo(
    () => Object.entries(quests).filter(([, q]) => q.status === 'InProgress').map(([id]) => id),
    [quests],
  );

  const [areaId,     setAreaId]     = useState<string>(CAMPUS_AREAS[0].id);
  const [category,   setCategory]   = useState<string>('side');
  const [difficulty, setDifficulty] = useState<string>('easy');
  const [questCount, setQuestCount] = useState(1);
  const [themeHint,  setThemeHint]  = useState('');

  const [generating, setGenerating] = useState(false);
  const [result,     setResult]     = useState<QuestDraftGenerationResult | null>(null);
  const [error,      setError]      = useState<string | null>(null);
  const [acceptedTitles, setAcceptedTitles] = useState<Set<string>>(new Set());

  const selectedArea = CAMPUS_AREAS.find((a) => a.id === areaId) ?? CAMPUS_AREAS[0];

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    setResult(null);
    setAcceptedTitles(new Set());
    try {
      const res = await generateQuestDraft({
        areaId,
        areaName: selectedArea.label,
        category,
        difficulty,
        questCount,
        themeHint: themeHint.trim() || undefined,
        playerLevel,
        activeQuestIds,
      });
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setGenerating(false);
    }
  };

  const handleAccept = (draft: QuestDraftData) => {
    const questId = `llm_quest_${Date.now()}`;
    const quest: Quest = {
      id: questId,
      title: `[LLM] ${draft.title}`,
      description: draft.description,
      category: draft.category as QuestCategory,
      objectives: draft.objectives.map((obj, i) => ({
        id: `${questId}_obj_${i}`,
        description: `[${obj.type}] ${obj.description}`,
        isCompleted: false,
      })),
      rewards: [],
      status: 'InProgress',
    };
    useQuestStore.getState().registerRuntimeQuest(quest);
    setAcceptedTitles((prev) => new Set([...prev, draft.title]));
  };

  const handleExport = (draft: QuestDraftData) => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `quest_draft_${draft.title.replace(/\s+/g, '_').toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDiscard = () => {
    setResult(null);
    setError(null);
    setAcceptedTitles(new Set());
  };

  return (
    <PanelShell
      isOpen={isOpen}
      onClose={onClose}
      title="LLM Quest Draft"
      subtitle="Generate reviewable quest drafts — dev only"
      icon={<ScrollText className="h-5 w-5" />}
      accent="amber"
      size="xl"
    >
      {/* Safety banner */}
      <div className="mb-4 flex items-start gap-2 rounded-md border border-yellow-600/40 bg-yellow-950/30 px-3 py-2 text-xs text-yellow-300">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          All generated content is a <strong>draft placeholder</strong>.{' '}
          Drafts are NOT added to official game data until you press <strong>Accept to Runtime</strong>.{' '}
          Runtime quests do <strong>not persist</strong> across page reloads.
        </span>
      </div>

      {/* ── Parameters ─────────────────────────────────────── */}
      <section className="mb-4">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-amber-300">Quest Parameters</h3>
        <div className="grid grid-cols-2 gap-2">
          <label className="col-span-2 flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">Area</span>
            <select
              value={areaId}
              onChange={(e) => setAreaId(e.target.value)}
              className="w-full rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-amber-600"
            >
              {CAMPUS_AREAS.map((a) => (
                <option key={a.id} value={a.id}>{a.label}</option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-amber-600"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">Difficulty</span>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-amber-600"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">Quest Count (1–3)</span>
            <select
              value={questCount}
              onChange={(e) => setQuestCount(Number(e.target.value))}
              className="rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-amber-600"
            >
              <option value={1}>1</option>
              <option value={2}>2</option>
              <option value={3}>3</option>
            </select>
          </label>

          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">Theme Hint (optional)</span>
            <input
              value={themeHint}
              onChange={(e) => setThemeHint(e.target.value)}
              placeholder="e.g. ghost mystery, missing item"
              className="rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-amber-600"
            />
          </label>
        </div>
      </section>

      {/* ── Auto context ────────────────────────────────────── */}
      <section className="mb-4">
        <h3 className="mb-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">Context (auto)</h3>
        <div className="grid grid-cols-2 gap-1 rounded bg-slate-900/50 px-3 py-2 font-mono text-[10px] text-slate-400">
          <span>Player Lv</span>
          <span className="text-slate-300">{playerLevel}</span>
          <span>Active Quests</span>
          <span className="text-slate-300">{activeQuestIds.length ? activeQuestIds.slice(0, 2).join(', ') + (activeQuestIds.length > 2 ? `…+${activeQuestIds.length - 2}` : '') : '—'}</span>
        </div>
      </section>

      {/* ── Generate button ─────────────────────────────────── */}
      <button
        onClick={handleGenerate}
        disabled={generating}
        className="mb-4 flex items-center gap-1.5 rounded-md bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600 disabled:opacity-50"
      >
        <Sparkles className={`h-3.5 w-3.5 ${generating ? 'animate-pulse' : ''}`} />
        {generating ? 'Generating…' : `Generate ${questCount} Quest Draft${questCount > 1 ? 's' : ''}`}
      </button>

      {error && (
        <div className="mb-3 rounded border border-red-700/40 bg-red-950/30 px-2 py-1.5 font-mono text-[11px] text-red-300">
          {error}
        </div>
      )}

      {/* ── Results ────────────────────────────────────────── */}
      {result && (
        <section className="space-y-3">
          {/* Validation errors (non-fatal) */}
          {result.validationErrors && result.validationErrors.length > 0 && (
            <div className="rounded border border-orange-700/40 bg-orange-950/20 px-3 py-2 text-[10px] text-orange-300 space-y-0.5">
              <p className="font-bold">Validation warnings:</p>
              {result.validationErrors.map((err, i) => (
                <p key={i}>• {err}</p>
              ))}
            </div>
          )}

          {result.drafts.map((draft, i) => (
            <DraftCard
              key={i}
              draft={draft}
              accepted={acceptedTitles.has(draft.title)}
              onAccept={() => handleAccept(draft)}
              onExport={() => handleExport(draft)}
            />
          ))}

          {result.drafts.length === 0 && (
            <div className="flex items-center gap-2 rounded border border-red-700/40 bg-red-950/20 px-3 py-2 text-xs text-red-300">
              <XCircle className="h-4 w-4 shrink-0" />
              No valid drafts were produced. All objectives may have used invalid types.
            </div>
          )}

          {result.drafts.length > 0 && (
            <div className="flex justify-end pt-1">
              <button
                onClick={handleDiscard}
                className="flex items-center gap-1 rounded-md bg-slate-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-600"
              >
                <XCircle className="h-3.5 w-3.5" />
                Discard All
              </button>
            </div>
          )}
        </section>
      )}
    </PanelShell>
  );
};
