import { useEffect, useState } from 'react';
import { AlertTriangle, Brain, Download, RotateCw, Wifi, WifiOff } from 'lucide-react';
import {
  checkLLMHealth,
  generateDialogue,
  generateQuestDraft,
  generateEventNarration,
  generateYokaiCodex,
  generateDispatchReport,
} from '../services/llmService';
import type {
  LLMProviderStatus,
  DialogueGenerationResult,
  QuestDraftGenerationResult,
  EventNarrationResult,
  YokaiCodexGenerationResult,
  DispatchReportGenerationResult,
} from '../types/llm';
import { YOKAI_DEFINITIONS } from '../data/yokaiDefinitions';
import { SEED_NPCS } from '../data/npcs';
import { RANDOM_EVENT_RULES } from '../data/randomEvents';

// Data-backed option lists so the assistant is selection-first (no hand-typed ids).
const NPC_OPTIONS = SEED_NPCS.map((n) => ({ id: n.id, label: n.name, role: n.role }));
const YOKAI_OPTIONS = YOKAI_DEFINITIONS.map((y) => ({ id: y.id, label: y.commonEnglishName, tribe: y.tribeByGame?.mainline ?? 'Unknown' }));
const EVENT_OPTIONS = RANDOM_EVENT_RULES.map((e) => ({ id: e.id, label: (e as { title?: string }).title ?? e.id }));
const TASK_TYPES = ['investigation', 'recon', 'rescue', 'collection', 'patrol', 'escort', 'delivery'] as const;

// ── Types ─────────────────────────────────────────────────────────────────────

type GenerationType =
  | 'npc_dialogue'
  | 'yokai_dialogue'
  | 'quest_draft'
  | 'event_narration'
  | 'yokai_codex'
  | 'dispatch_report';

interface DraftHistoryEntry {
  id: string;
  type: GenerationType;
  generatedAt: string;
  modelName: string;
  content: unknown;
  summary: string;
  needsReview: true;
  appliedToRuntime: false;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const GENERATION_TYPES: { id: GenerationType; label: string; icon: string }[] = [
  { id: 'npc_dialogue',    label: 'NPC Dialogue',    icon: '💬' },
  { id: 'yokai_dialogue',  label: 'Yokai Dialogue',  icon: '👻' },
  { id: 'quest_draft',     label: 'Quest Draft',     icon: '📜' },
  { id: 'event_narration', label: 'Event Narration', icon: '✨' },
  { id: 'yokai_codex',     label: 'Yokai Codex',     icon: '📖' },
  { id: 'dispatch_report', label: 'Dispatch Report', icon: '📦' },
];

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

const YOKAI_TRIBES = [
  'Brave', 'Charming', 'Eerie', 'Heartful', 'Mysterious',
  'Shady', 'Slippery', 'Tough', 'Wicked', 'Unknown',
] as const;

// ── Helpers ───────────────────────────────────────────────────────────────────

function makeSummary(type: GenerationType, content: unknown): string {
  try {
    const r = content as Record<string, unknown>;
    switch (type) {
      case 'npc_dialogue':
      case 'yokai_dialogue': {
        const lines = r['lines'] as string[] | undefined;
        return (lines?.[0] ?? '').slice(0, 60) || '(dialogue)';
      }
      case 'quest_draft': {
        const drafts = r['drafts'] as Array<{ title?: string }> | undefined;
        return drafts?.[0]?.title?.slice(0, 60) ?? '(quest)';
      }
      case 'event_narration':
        return (String(r['shortToastText'] ?? r['narration'] ?? '')).slice(0, 60) || '(event)';
      case 'yokai_codex':
        return (String(r['shortDescription'] ?? '')).slice(0, 60) || '(codex)';
      case 'dispatch_report':
        return (String(r['shortSummary'] ?? '')).slice(0, 60) || '(dispatch)';
    }
  } catch {
    return '(draft)';
  }
}

function downloadJson(obj: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Sub-components ────────────────────────────────────────────────────────────

const FieldInput = ({
  label, value, onChange, placeholder, readOnly,
}: {
  label: string; value: string;
  onChange?: (v: string) => void;
  placeholder?: string; readOnly?: boolean;
}) => (
  <label className="flex flex-col gap-0.5">
    <span className="text-[10px] text-slate-400">{label}</span>
    <input
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder={placeholder}
      readOnly={readOnly}
      className="rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600 disabled:opacity-50"
    />
  </label>
);

const FieldSelect = ({
  label, value, onChange, options,
}: {
  label: string; value: string;
  onChange: (v: string) => void;
  options: readonly string[] | readonly { id: string; label: string }[];
}) => (
  <label className="flex flex-col gap-0.5">
    <span className="text-[10px] text-slate-400">{label}</span>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600"
    >
      {options.map((o) =>
        typeof o === 'string'
          ? <option key={o} value={o}>{o}</option>
          : <option key={o.id} value={o.id}>{o.label}</option>
      )}
    </select>
  </label>
);

// ── Preview renderers ─────────────────────────────────────────────────────────

function DialoguePreview({ result }: { result: DialogueGenerationResult }) {
  return (
    <div className="space-y-2">
      <p className="text-[10px] font-bold text-violet-400">{result.speakerLabel}</p>
      {result.lines.map((line, i) => (
        <p key={i} className="text-sm leading-relaxed text-slate-100">&ldquo;{line}&rdquo;</p>
      ))}
      {result.suggestedEmotion && (
        <p className="text-[10px] text-slate-500">Emotion: {result.suggestedEmotion}</p>
      )}
    </div>
  );
}

function QuestPreview({ result }: { result: QuestDraftGenerationResult }) {
  const draft = result.drafts[0];
  if (!draft) return <p className="text-xs text-slate-500">No drafts returned.</p>;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1">
        <span className="rounded border border-sky-700/40 bg-sky-950/30 px-1.5 py-0.5 text-[10px] text-sky-300">{draft.category}</span>
        <span className="rounded border border-yellow-700/40 bg-yellow-950/30 px-1.5 py-0.5 text-[10px] text-yellow-300">{draft.estimatedDifficulty}</span>
        <span className="rounded border border-slate-700/40 bg-slate-900/30 px-1.5 py-0.5 text-[10px] text-slate-400">Lv {draft.requiredPlayerLevel}+</span>
      </div>
      <p className="font-semibold text-slate-100">{draft.title}</p>
      <p className="text-xs leading-relaxed text-slate-300">{draft.description}</p>
      {draft.objectives.length > 0 && (
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Objectives</p>
          <ul className="space-y-0.5">
            {draft.objectives.map((obj, i) => (
              <li key={i} className="text-xs text-slate-300">• [{obj.type}] {obj.description}</li>
            ))}
          </ul>
        </div>
      )}
      {draft.rewards.length > 0 && (
        <p className="text-[10px] text-slate-400">Rewards: {draft.rewards.join(', ')}</p>
      )}
      {result.drafts.length > 1 && (
        <p className="text-[10px] text-slate-500">+{result.drafts.length - 1} more draft(s) — see full JSON</p>
      )}
    </div>
  );
}

function EventPreview({ result }: { result: EventNarrationResult }) {
  return (
    <div className="space-y-2">
      <p className="text-sm leading-relaxed text-slate-100">{result.narration}</p>
      <div className="flex flex-wrap gap-1.5 mt-1">
        {result.shortToastText && (
          <span className="rounded border border-emerald-700/40 bg-emerald-950/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
            Toast: &ldquo;{result.shortToastText}&rdquo;
          </span>
        )}
      </div>
      {result.suggestedFollowUpHint && (
        <p className="text-[10px] italic text-slate-400">→ {result.suggestedFollowUpHint}</p>
      )}
    </div>
  );
}

function CodexPreview({ result }: { result: YokaiCodexGenerationResult }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium leading-relaxed text-violet-100">{result.shortDescription}</p>
      {result.longDescription && (
        <p className="text-xs leading-relaxed text-slate-300">{result.longDescription}</p>
      )}
      <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[10px]">
        {result.habitatHint   && <><span className="text-slate-500">Habitat</span>   <span className="text-slate-300">{result.habitatHint}</span></>}
        {result.discoveryHint && <><span className="text-slate-500">Discovery</span> <span className="text-slate-300">{result.discoveryHint}</span></>}
        {result.friendshipHint && <><span className="text-slate-500">Friendship</span> <span className="text-slate-300">{result.friendshipHint}</span></>}
        {result.battleHint    && <><span className="text-slate-500">Battle</span>    <span className="text-slate-300">{result.battleHint}</span></>}
        {result.dispatchHint  && <><span className="text-slate-500">Dispatch</span>  <span className="text-slate-300">{result.dispatchHint}</span></>}
        {result.bossHint      && <><span className="text-slate-500">Boss</span>      <span className="text-violet-300 font-medium">{result.bossHint}</span></>}
      </div>
      {(result.warningNotes?.length ?? 0) > 0 && (
        <div className="flex flex-wrap gap-1">
          {result.warningNotes!.map((w, i) => (
            <span key={i} className="rounded border border-orange-700/40 bg-orange-950/20 px-1.5 py-0.5 text-[10px] text-orange-300">⚠ {w}</span>
          ))}
        </div>
      )}
    </div>
  );
}

function DispatchPreview({ result }: { result: DispatchReportGenerationResult }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-violet-100">{result.shortSummary}</p>
      {result.fullReport && (
        <p className="text-xs leading-relaxed text-slate-300">{result.fullReport}</p>
      )}
      {result.clueText && (
        <p className="text-xs italic text-amber-400">→ {result.clueText}</p>
      )}
      {(result.yokaiCommentLines?.length ?? 0) > 0 && (
        <div className="space-y-0.5">
          {result.yokaiCommentLines!.map((line, i) => (
            <p key={i} className="text-[11px] italic text-slate-400">&ldquo;{line}&rdquo;</p>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Form components ───────────────────────────────────────────────────────────

function DialogueForm({
  speakerKind,
  speakerName, setSpeakerName,
  speakerRole, setSpeakerRole,
  dialogueAreaId, setDialogueAreaId,
  dialogueTone, setDialogueTone,
  maxLines, setMaxLines,
}: {
  speakerKind: 'npc' | 'yokai';
  speakerName: string; setSpeakerName: (v: string) => void;
  speakerRole: string; setSpeakerRole: (v: string) => void;
  dialogueAreaId: string; setDialogueAreaId: (v: string) => void;
  dialogueTone: string; setDialogueTone: (v: string) => void;
  maxLines: number; setMaxLines: (v: number) => void;
}) {
  const opts = speakerKind === 'yokai' ? YOKAI_OPTIONS : NPC_OPTIONS;
  const curId = opts.find((o) => o.label === speakerName)?.id ?? '';
  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="col-span-2">
        <FieldSelect
          label={speakerKind === 'yokai' ? 'Speaker (Yokai)' : 'Speaker (NPC)'}
          value={curId}
          onChange={(id) => {
            const o = opts.find((x) => x.id === id);
            if (!o) return;
            setSpeakerName(o.label);
            setSpeakerRole(speakerKind === 'yokai' ? 'yokai companion' : ((o as { role?: string }).role ?? 'npc'));
          }}
          options={[{ id: '', label: '(choose)' }, ...opts.map((o) => ({ id: o.id, label: o.label }))]}
        />
      </div>
      <div className="col-span-2 text-[10px] text-slate-500">Role: <span className="text-slate-300">{speakerRole || '—'}</span></div>
      <FieldSelect label="Area" value={dialogueAreaId} onChange={setDialogueAreaId} options={CAMPUS_AREAS} />
      <FieldSelect label="Tone" value={dialogueTone} onChange={setDialogueTone}
        options={['neutral', 'friendly', 'serious', 'mysterious', 'urgent']} />
      <label className="flex flex-col gap-0.5 col-span-2">
        <span className="text-[10px] text-slate-400">Max Lines (1–4)</span>
        <input type="number" min={1} max={4} value={maxLines}
          onChange={(e) => setMaxLines(Number(e.target.value))}
          className="w-20 rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600" />
      </label>
    </div>
  );
}

function QuestForm({
  questAreaId, setQuestAreaId,
  questCategory, setQuestCategory,
  questDifficulty, setQuestDifficulty,
  themeHint, setThemeHint,
  questCount, setQuestCount,
}: {
  questAreaId: string; setQuestAreaId: (v: string) => void;
  questCategory: string; setQuestCategory: (v: string) => void;
  questDifficulty: string; setQuestDifficulty: (v: string) => void;
  themeHint: string; setThemeHint: (v: string) => void;
  questCount: number; setQuestCount: (v: number) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <FieldSelect label="Area" value={questAreaId} onChange={setQuestAreaId} options={CAMPUS_AREAS} />
      <FieldSelect label="Category" value={questCategory} onChange={setQuestCategory}
        options={['side', 'exploration', 'friendship', 'boss']} />
      <FieldSelect label="Difficulty" value={questDifficulty} onChange={setQuestDifficulty}
        options={['easy', 'medium', 'hard']} />
      <label className="flex flex-col gap-0.5">
        <span className="text-[10px] text-slate-400">Quest Count (1–3)</span>
        <input type="number" min={1} max={3} value={questCount}
          onChange={(e) => setQuestCount(Number(e.target.value))}
          className="rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600" />
      </label>
      <div className="col-span-2">
        <FieldInput label="Theme Hint (optional)" value={themeHint} onChange={setThemeHint}
          placeholder="e.g. missing items, haunted shelves" />
      </div>
    </div>
  );
}

function EventForm({
  eventTitle, setEventTitle,
  eventId, setEventId,
  eventAreaId, setEventAreaId,
  eventTone, setEventTone,
  maxLength, setMaxLength,
}: {
  eventTitle: string; setEventTitle: (v: string) => void;
  eventId: string; setEventId: (v: string) => void;
  eventAreaId: string; setEventAreaId: (v: string) => void;
  eventTone: string; setEventTone: (v: string) => void;
  maxLength: number; setMaxLength: (v: number) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="col-span-2">
        <FieldSelect label="Event" value={eventId}
          onChange={(id) => { const e = EVENT_OPTIONS.find((o) => o.id === id); setEventId(id); if (e) setEventTitle(e.label); }}
          options={[{ id: '', label: '(choose event)' }, ...EVENT_OPTIONS]} />
      </div>
      <div className="col-span-2">
        <FieldInput label="Title (optional override)" value={eventTitle} onChange={setEventTitle} placeholder="auto-filled from the chosen event" />
      </div>
      <FieldSelect label="Area" value={eventAreaId} onChange={setEventAreaId} options={CAMPUS_AREAS} />
      <FieldSelect label="Tone" value={eventTone} onChange={setEventTone}
        options={['atmospheric', 'eerie', 'mysterious', 'friendly', 'tense']} />
      <label className="flex flex-col gap-0.5 col-span-2">
        <span className="text-[10px] text-slate-400">Max Length (50–300)</span>
        <input type="number" min={50} max={300} value={maxLength}
          onChange={(e) => setMaxLength(Number(e.target.value))}
          className="w-24 rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600" />
      </label>
    </div>
  );
}

function CodexForm({
  yokaiId, setYokaiId,
  yokaiName, setYokaiName,
  tribe, setTribe,
  codexTone, setCodexTone,
}: {
  yokaiId: string; setYokaiId: (v: string) => void;
  yokaiName: string; setYokaiName: (v: string) => void;
  tribe: string; setTribe: (v: string) => void;
  codexTone: string; setCodexTone: (v: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="col-span-2">
        <FieldSelect label="Yokai" value={yokaiId}
          onChange={(id) => { const y = YOKAI_OPTIONS.find((o) => o.id === id); setYokaiId(id); if (y) { setYokaiName(y.label); setTribe(y.tribe); } }}
          options={[{ id: '', label: '(choose a yokai)' }, ...YOKAI_OPTIONS]} />
      </div>
      {yokaiName && <div className="col-span-2 text-[10px] text-slate-500">Name: <span className="text-slate-300">{yokaiName}</span></div>}
      <FieldSelect label="Tribe" value={tribe} onChange={setTribe} options={[...YOKAI_TRIBES]} />
      <FieldSelect label="Tone" value={codexTone} onChange={setCodexTone}
        options={['atmospheric', 'whimsical', 'eerie', 'serious']} />
    </div>
  );
}

function DispatchForm({
  taskTitle, setTaskTitle,
  taskType, setTaskType,
  zoneName, setZoneName,
  dispatchSuccess, setDispatchSuccess,
  dispatchTone, setDispatchTone,
}: {
  taskTitle: string; setTaskTitle: (v: string) => void;
  taskType: string; setTaskType: (v: string) => void;
  zoneName: string; setZoneName: (v: string) => void;
  dispatchSuccess: boolean; setDispatchSuccess: (v: boolean) => void;
  dispatchTone: string; setDispatchTone: (v: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="col-span-2">
        <FieldInput label="Task Title (optional)" value={taskTitle} onChange={setTaskTitle} placeholder="e.g. Library Recon" />
      </div>
      <FieldSelect label="Task Type" value={taskType} onChange={setTaskType} options={[...TASK_TYPES]} />
      <FieldSelect label="Zone" value={zoneName} onChange={setZoneName} options={CAMPUS_AREAS.map((a) => a.label)} />
      <label className="flex flex-col gap-0.5">
        <span className="text-[10px] text-slate-400">Tone</span>
        <select value={dispatchTone} onChange={(e) => setDispatchTone(e.target.value)}
          className="rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600">
          {['adventurous', 'solemn', 'comic'].map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </label>
      <label className="flex items-center gap-2 col-span-2 cursor-pointer">
        <input type="checkbox" checked={dispatchSuccess} onChange={(e) => setDispatchSuccess(e.target.checked)}
          className="h-3.5 w-3.5 accent-violet-500" />
        <span className="text-xs text-slate-300">Mission succeeded</span>
      </label>
    </div>
  );
}

// ── Main Panel ────────────────────────────────────────────────────────────────

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const LLMContentAssistantPanel = ({ isOpen, onClose }: Props) => {
  // ── Panel state ──────────────────────────────────────────────────────────
  const [activeType, setActiveType] = useState<GenerationType>('npc_dialogue');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<unknown>(null);
  const [currentResultType, setCurrentResultType] = useState<GenerationType>('npc_dialogue');
  const [history, setHistory] = useState<DraftHistoryEntry[]>([]);
  const [health, setHealth] = useState<LLMProviderStatus | null>(null);
  const [showMeta, setShowMeta] = useState(false);

  // ── Dialogue form state ─────────────────────────────────────────────────
  const [speakerName, setSpeakerName] = useState('Researcher Mina');
  const [speakerRole, setSpeakerRole] = useState('researcher');
  const [dialogueAreaId, setDialogueAreaId] = useState('area_central_courtyard');
  const [dialogueTone, setDialogueTone] = useState('friendly');
  const [maxLines, setMaxLines] = useState(2);

  // ── Quest form state ────────────────────────────────────────────────────
  const [questAreaId, setQuestAreaId] = useState('area_old_library');
  const [questCategory, setQuestCategory] = useState('side');
  const [questDifficulty, setQuestDifficulty] = useState('easy');
  const [themeHint, setThemeHint] = useState('');
  const [questCount, setQuestCount] = useState(1);

  // ── Event form state ────────────────────────────────────────────────────
  const [eventTitle, setEventTitle] = useState('Mysterious Sound');
  const [eventId, setEventId] = useState('evt_sound_001');
  const [eventAreaId, setEventAreaId] = useState('area_central_courtyard');
  const [eventTone, setEventTone] = useState('atmospheric');
  const [maxLength, setMaxLength] = useState(120);

  // ── Codex form state ────────────────────────────────────────────────────
  const [yokaiId, setYokaiId] = useState('');
  const [yokaiName, setYokaiName] = useState('');
  const [tribe, setTribe] = useState('Unknown');
  const [codexTone, setCodexTone] = useState('atmospheric');

  // ── Dispatch form state ─────────────────────────────────────────────────
  const [taskTitle, setTaskTitle] = useState('Library Recon');
  const [taskType, setTaskType] = useState('investigation');
  const [zoneName, setZoneName] = useState('Old Library');
  const [dispatchSuccess, setDispatchSuccess] = useState(true);
  const [dispatchTone, setDispatchTone] = useState('adventurous');

  // Health check on open
  useEffect(() => {
    if (!isOpen) return;
    checkLLMHealth()
      .then(setHealth)
      .catch(() => setHealth(null));
  }, [isOpen]);

  // ── Generate ────────────────────────────────────────────────────────────
  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      let result: unknown;
      switch (activeType) {
        case 'npc_dialogue':
          result = await generateDialogue({
            speakerType: 'npc',
            speakerName,
            speakerRole,
            areaId: dialogueAreaId,
            areaName: dialogueAreaId,
            tone: dialogueTone,
            maxLines,
          });
          break;
        case 'yokai_dialogue':
          result = await generateDialogue({
            speakerType: 'yokai',
            speakerName,
            speakerRole: speakerRole || 'yokai companion',
            areaId: dialogueAreaId,
            areaName: dialogueAreaId,
            tone: dialogueTone,
            maxLines,
          });
          break;
        case 'quest_draft':
          result = await generateQuestDraft({
            areaId: questAreaId,
            areaName: questAreaId,
            category: questCategory,
            difficulty: questDifficulty,
            themeHint,
            questCount,
          });
          break;
        case 'event_narration':
          result = await generateEventNarration({
            eventId,
            eventTitle,
            areaId: eventAreaId,
            areaName: eventAreaId,
            tone: eventTone,
            maxLength,
          });
          break;
        case 'yokai_codex':
          result = await generateYokaiCodex({
            yokaiId: yokaiId || 'yokai_unknown',
            yokaiName,
            tribe,
            tone: codexTone,
          });
          break;
        case 'dispatch_report':
          result = await generateDispatchReport({
            taskTitle,
            taskType,
            zoneName,
            success: dispatchSuccess,
            tone: dispatchTone,
            maxLength: 200,
          });
          break;
      }

      setCurrentResult(result);
      setCurrentResultType(activeType);

      const meta = (result as Record<string, unknown>)?.['metadata'] as Record<string, unknown> | undefined;
      const entry: DraftHistoryEntry = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        type: activeType,
        generatedAt: new Date().toISOString(),
        modelName: String(meta?.['modelName'] ?? 'unknown'),
        content: result,
        summary: makeSummary(activeType, result),
        needsReview: true,
        appliedToRuntime: false,
      };
      setHistory((prev) => [...prev.slice(-19), entry]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setGenerating(false);
    }
  };

  // ── Export ──────────────────────────────────────────────────────────────
  const handleExportCurrent = () => {
    if (!currentResult) return;
    const payload = {
      ...((currentResult as object) ?? {}),
      _warning: 'LLM draft content. Review before use as official game data.',
      needsReview: true,
      appliedToRuntime: false,
    };
    downloadJson(payload, `llm_draft_${currentResultType}_${Date.now()}.json`);
  };

  const handleExportAllHistory = () => {
    if (history.length === 0) return;
    const payload = {
      _warning: 'LLM draft history. Review before use as official game data.',
      exportedAt: new Date().toISOString(),
      entries: history,
    };
    downloadJson(payload, `llm_history_${Date.now()}.json`);
  };

  if (!isOpen) return null;

  const typeInfo = GENERATION_TYPES.find((t) => t.id === activeType)!;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md" onClick={onClose}>
      <div className="flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-violet-700/40 bg-slate-950/97 shadow-2xl" onClick={(e) => e.stopPropagation()}>

        {/* ── Header ───────────────────────────────────────────────────── */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-800 bg-gradient-to-r from-violet-900/30 via-slate-900 to-slate-900 px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/15 ring-1 ring-violet-400/30">
              <Brain className="h-5 w-5 text-violet-300" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-50">LLM Content Assistant</h2>
              <p className="text-[10px] text-slate-500">Developer tool · F5 · draft generation only</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Health pill */}
            {health ? (
              <span className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
                health.available
                  ? 'border-green-700/40 bg-green-950/30 text-green-400'
                  : 'border-red-700/40 bg-red-950/30 text-red-400'
              }`}>
                {health.available ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                {health.available ? `${health.latencyMs?.toFixed(0) ?? '?'}ms` : 'Offline'}
                {health.modelName?.startsWith('mock') && ' · mock'}
              </span>
            ) : (
              <button
                onClick={() => checkLLMHealth().then(setHealth).catch(() => {})}
                className="flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800 px-2.5 py-1 text-[10px] text-slate-400 hover:text-slate-200"
              >
                <RotateCw className="h-3 w-3" /> Check health
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close"
            >
              ✕
            </button>
          </div>
        </div>

        {/* ── Safety banner ─────────────────────────────────────────────── */}
        <div className="shrink-0 flex items-center gap-2 border-b border-yellow-800/30 bg-yellow-950/20 px-5 py-1.5">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-yellow-400" />
          <span className="text-[10px] text-yellow-300">
            All generated content is a <strong>draft for review</strong>. Not applied to game data. Never use as official lore.
          </span>
        </div>

        {/* ── Body ─────────────────────────────────────────────────────── */}
        <div className="flex min-h-0 flex-1">

          {/* Left: type selector */}
          <div className="flex w-44 shrink-0 flex-col border-r border-slate-800 bg-slate-950/60">
            <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
              {GENERATION_TYPES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => { setActiveType(t.id); setCurrentResult(null); setError(null); }}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                    activeType === t.id
                      ? 'bg-violet-700/30 font-semibold text-violet-200 ring-1 ring-violet-600/40'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <span className="text-base leading-none">{t.icon}</span>
                  <span className="leading-tight">{t.label}</span>
                </button>
              ))}
            </div>

            {/* Generate button */}
            <div className="shrink-0 border-t border-slate-800 p-3">
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-violet-700 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Brain className={`h-3.5 w-3.5 ${generating ? 'animate-pulse' : ''}`} />
                {generating ? 'Generating…' : 'Generate'}
              </button>
            </div>
          </div>

          {/* Right: form + preview */}
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <div className="flex min-h-0 flex-1 divide-x divide-slate-800 overflow-hidden">

              {/* Form */}
              <div className="w-80 shrink-0 overflow-y-auto p-4">
                <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  {typeInfo.icon} {typeInfo.label} · Context
                </p>
                {(activeType === 'npc_dialogue' || activeType === 'yokai_dialogue') && (
                  <DialogueForm
                    speakerKind={activeType === 'yokai_dialogue' ? 'yokai' : 'npc'}
                    speakerName={speakerName} setSpeakerName={setSpeakerName}
                    speakerRole={speakerRole} setSpeakerRole={setSpeakerRole}
                    dialogueAreaId={dialogueAreaId} setDialogueAreaId={setDialogueAreaId}
                    dialogueTone={dialogueTone} setDialogueTone={setDialogueTone}
                    maxLines={maxLines} setMaxLines={setMaxLines}
                  />
                )}
                {activeType === 'quest_draft' && (
                  <QuestForm
                    questAreaId={questAreaId} setQuestAreaId={setQuestAreaId}
                    questCategory={questCategory} setQuestCategory={setQuestCategory}
                    questDifficulty={questDifficulty} setQuestDifficulty={setQuestDifficulty}
                    themeHint={themeHint} setThemeHint={setThemeHint}
                    questCount={questCount} setQuestCount={setQuestCount}
                  />
                )}
                {activeType === 'event_narration' && (
                  <EventForm
                    eventTitle={eventTitle} setEventTitle={setEventTitle}
                    eventId={eventId} setEventId={setEventId}
                    eventAreaId={eventAreaId} setEventAreaId={setEventAreaId}
                    eventTone={eventTone} setEventTone={setEventTone}
                    maxLength={maxLength} setMaxLength={setMaxLength}
                  />
                )}
                {activeType === 'yokai_codex' && (
                  <CodexForm
                    yokaiId={yokaiId} setYokaiId={setYokaiId}
                    yokaiName={yokaiName} setYokaiName={setYokaiName}
                    tribe={tribe} setTribe={setTribe}
                    codexTone={codexTone} setCodexTone={setCodexTone}
                  />
                )}
                {activeType === 'dispatch_report' && (
                  <DispatchForm
                    taskTitle={taskTitle} setTaskTitle={setTaskTitle}
                    taskType={taskType} setTaskType={setTaskType}
                    zoneName={zoneName} setZoneName={setZoneName}
                    dispatchSuccess={dispatchSuccess} setDispatchSuccess={setDispatchSuccess}
                    dispatchTone={dispatchTone} setDispatchTone={setDispatchTone}
                  />
                )}
              </div>

              {/* Preview */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Preview</p>
                  {currentResult !== null && (
                    <div className="flex items-center gap-2">
                      <span className="rounded border border-yellow-700/40 bg-yellow-950/20 px-1.5 py-0.5 text-[9px] font-bold text-yellow-400">
                        needsReview
                      </span>
                      <button
                        onClick={() => setShowMeta((v) => !v)}
                        className="text-[10px] text-slate-500 hover:text-slate-300"
                      >
                        {showMeta ? 'Hide meta' : 'Show meta'}
                      </button>
                      <button
                        onClick={handleExportCurrent}
                        className="flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300 hover:text-white"
                      >
                        <Download className="h-3 w-3" /> Export JSON
                      </button>
                    </div>
                  )}
                </div>

                {error && (
                  <div className="mb-3 rounded border border-red-700/40 bg-red-950/30 px-3 py-2 font-mono text-[11px] text-red-300">
                    {error}
                  </div>
                )}

                {currentResult === null && !error && (
                  <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-slate-800 text-xs text-slate-600">
                    Fill in the form and click Generate to see a preview.
                  </div>
                )}

                {currentResult !== null && (
                  <div className="space-y-3">
                    <div className="rounded-lg border border-violet-700/30 bg-violet-950/15 p-3">
                      {currentResultType === 'npc_dialogue' || currentResultType === 'yokai_dialogue'
                        ? <DialoguePreview result={currentResult as DialogueGenerationResult} />
                        : currentResultType === 'quest_draft'
                        ? <QuestPreview result={currentResult as QuestDraftGenerationResult} />
                        : currentResultType === 'event_narration'
                        ? <EventPreview result={currentResult as EventNarrationResult} />
                        : currentResultType === 'yokai_codex'
                        ? <CodexPreview result={currentResult as YokaiCodexGenerationResult} />
                        : <DispatchPreview result={currentResult as DispatchReportGenerationResult} />
                      }
                    </div>

                    {showMeta && (
                      <details open>
                        <summary className="cursor-pointer select-none text-[10px] text-slate-500 hover:text-slate-400">
                          Full JSON ▾
                        </summary>
                        <pre className="mt-1 overflow-x-auto rounded bg-slate-900 p-2 text-[9px] leading-relaxed text-slate-400">
                          {JSON.stringify(currentResult, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── History bar ───────────────────────────────────────────────── */}
        <div className="shrink-0 flex items-center gap-3 border-t border-slate-800 bg-slate-950/80 px-4 py-2 min-h-[44px]">
          <span className="text-[10px] text-slate-500 shrink-0">
            History ({history.length})
          </span>
          {history.length > 0 && (
            <button
              onClick={handleExportAllHistory}
              className="shrink-0 flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400 hover:text-slate-200"
            >
              <Download className="h-3 w-3" /> Export All
            </button>
          )}
          <div className="flex gap-2 overflow-x-auto">
            {history.slice().reverse().slice(0, 10).map((entry) => {
              const info = GENERATION_TYPES.find((t) => t.id === entry.type)!;
              return (
                <button
                  key={entry.id}
                  onClick={() => { setActiveType(entry.type); setCurrentResult(entry.content); setCurrentResultType(entry.type); setError(null); }}
                  className="shrink-0 flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-[10px] text-slate-400 hover:border-violet-600/50 hover:text-slate-200"
                  title={entry.generatedAt}
                >
                  <span>{info.icon}</span>
                  <span className="max-w-[120px] truncate">{entry.summary}</span>
                </button>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
