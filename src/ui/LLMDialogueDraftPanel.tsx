import { useState, useMemo } from 'react';
import { AlertTriangle, Sparkles, CheckCircle, XCircle } from 'lucide-react';
import { PanelShell } from './PanelShell';
import { generateDialogue } from '../services/llmService';
import type { DialogueGenerationResult } from '../types/llm';
import type { DialogueTree } from '../types/dialogue';
import { usePlayerStore } from '../stores/playerStore';
import { useProgressionStore } from '../stores/progressionStore';
import { useQuestStore } from '../stores/questStore';
import { useYokaiRosterStore } from '../stores/yokaiRosterStore';
import { useDialogueStore } from '../stores/dialogueStore';
import { useEditorNpcStore } from '../stores/editorNpcStore';
import { SEED_NPCS, getNpcProfile } from '../data/npcs';
import { YOKAI_DEFINITIONS } from '../data/yokaiDefinitions';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface SpeakerOption {
  id: string;
  name: string;
  role: string;
  type: 'npc' | 'yokai' | 'boss' | 'system';
}

const NPC_SPEAKERS: SpeakerOption[] = SEED_NPCS.map((n) => ({
  id: n.id,
  name: n.name,
  role: n.role,
  type: 'npc',
}));

const YOKAI_SPEAKERS: SpeakerOption[] = YOKAI_DEFINITIONS.map((d) => ({
  id: d.id,
  name: d.commonEnglishName || d.romajiName,
  role: `Yokai · ${d.tribeByGame?.['mainline'] ?? 'Unknown'} Tribe`,
  type: d.roles?.includes('bossKiller') ? 'boss' : 'yokai',
}));

const ALL_SPEAKERS: SpeakerOption[] = [...NPC_SPEAKERS, ...YOKAI_SPEAKERS];

const TONES = ['friendly', 'mysterious', 'funny', 'serious', 'boss', 'tutorial'] as const;

function EmotionBadge({ emotion }: { emotion: string | null }) {
  if (!emotion || emotion === 'neutral') return null;
  const colorMap: Record<string, string> = {
    happy: 'text-yellow-300 border-yellow-600/40 bg-yellow-950/30',
    worried: 'text-orange-300 border-orange-600/40 bg-orange-950/30',
    suspicious: 'text-amber-300 border-amber-600/40 bg-amber-950/30',
    excited: 'text-green-300 border-green-600/40 bg-green-950/30',
    tired: 'text-slate-400 border-slate-600/40 bg-slate-900/30',
    angry: 'text-red-300 border-red-600/40 bg-red-950/30',
    mysterious: 'text-violet-300 border-violet-600/40 bg-violet-950/30',
  };
  const cls = colorMap[emotion] ?? 'text-slate-300 border-slate-600/40 bg-slate-900/30';
  return (
    <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${cls}`}>
      {emotion}
    </span>
  );
}

function NextActionBadge({ action }: { action: string | null }) {
  if (!action || action === 'none') return null;
  return (
    <span className="rounded border border-sky-600/40 bg-sky-950/30 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
      → {action.replace(/_/g, ' ')}
    </span>
  );
}

export const LLMDialogueDraftPanel = ({ isOpen, onClose }: Props) => {
  const currentAreaId  = usePlayerStore((s) => s.currentAreaId);
  const playerLevel    = useProgressionStore((s) => s.level);
  const quests         = useQuestStore((s) => s.quests);
  const instances = useYokaiRosterStore((s) => s.instances);
  const partySlots = useYokaiRosterStore((s) => s.partySlots);

  const activeQuestIds = useMemo(
    () => Object.entries(quests).filter(([, q]) => q.status === 'InProgress').map(([id]) => id),
    [quests],
  );
  const completedQuestIds = useMemo(
    () => Object.entries(quests).filter(([, q]) => q.status === 'Completed').map(([id]) => id),
    [quests],
  );
  const activeYokaiIds = useMemo(
    () =>
      partySlots
        .filter(Boolean)
        .map((instanceId) => instances.find((i) => i.instanceId === instanceId)?.yokaiId)
        .filter((id): id is string => Boolean(id)),
    [partySlots, instances],
  );

  // Form state
  const [speakerId, setSpeakerId]     = useState(ALL_SPEAKERS[0].id);
  const [tone, setTone]               = useState<string>('friendly');
  const [maxLines, setMaxLines]       = useState(2);

  // Result state
  const [generating, setGenerating]         = useState(false);
  const [draftResult, setDraftResult]       = useState<DialogueGenerationResult | null>(null);
  const [error, setError]                   = useState<string | null>(null);
  const [appliedToRuntime, setAppliedToRuntime] = useState(false);
  const [appliedPermanent, setAppliedPermanent] = useState<string | null>(null);

  const selectedSpeaker = ALL_SPEAKERS.find((s) => s.id === speakerId) ?? ALL_SPEAKERS[0];

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    setDraftResult(null);
    setAppliedToRuntime(false);
    setAppliedPermanent(null);
    try {
      const result = await generateDialogue({
        speakerId,
        speakerName: selectedSpeaker.name,
        speakerType: selectedSpeaker.type,
        speakerRole: selectedSpeaker.role,
        areaId: currentAreaId,
        areaName: currentAreaId,
        currentQuestIds: activeQuestIds,
        completedQuestIds,
        playerLevel,
        activeYokaiIds,
        tone,
        maxLines,
        language: 'en',
      });
      setDraftResult(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setGenerating(false);
    }
  };

  // Build a DialogueTree from the generated lines under the given tree id.
  const buildTree = (treeId: string): DialogueTree => {
    const nodes = Object.fromEntries(
      (draftResult?.lines ?? []).map((line, i) => [
        `node_${i}`,
        {
          id: `node_${i}`,
          speaker: draftResult?.speakerLabel ?? selectedSpeaker.name,
          text: line,
          nextNodeId: i < (draftResult?.lines.length ?? 0) - 1 ? `node_${i + 1}` : null,
        },
      ]),
    );
    return { id: treeId, rootNodeId: 'node_0', nodes };
  };

  // Preview only: ephemeral tempTree, plays once now (not persisted, not attached).
  const handleApply = () => {
    if (!draftResult) return;
    const treeId = `llm_draft_${Date.now()}`;
    useDialogueStore.getState().registerTempTree(buildTree(treeId));
    useDialogueStore.getState().startDialogue(treeId);
    setAppliedToRuntime(true);
    onClose();
  };

  // Permanent: install as an editor dialogue tree under the NPC's tree id. getDialogueTree
  // resolves editor trees before seed, so this overrides that NPC's conversation for good
  // (persisted + editable in the Phase 88 NPC editor). NPC speakers only.
  const handleApplyToNpc = () => {
    if (!draftResult || selectedSpeaker.type !== 'npc') return;
    const profile = getNpcProfile(speakerId);
    const targetTreeId = profile?.dialogueTreeId ?? `llm_npc_${speakerId}`;
    useEditorNpcStore.getState().upsertDialogueTree(buildTree(targetTreeId));
    // If this is an editor NPC with no tree yet, point it at the new tree.
    const isEditorNpc = !SEED_NPCS.some((n) => n.id === speakerId);
    if (isEditorNpc && !profile?.dialogueTreeId) {
      useEditorNpcStore.getState().updateNpc(speakerId, { dialogueTreeId: targetTreeId });
    }
    setAppliedPermanent(profile?.dialogueTreeId ? selectedSpeaker.name : `${selectedSpeaker.name} (this NPC had no dialogue; the tree was installed but must be assigned in the NPC editor)`);
  };

  const handleDiscard = () => {
    setDraftResult(null);
    setError(null);
    setAppliedToRuntime(false);
  };

  return (
    <PanelShell
      isOpen={isOpen}
      onClose={onClose}
      title="LLM Dialogue Draft"
      subtitle="Generate placeholder NPC dialogue — dev only"
      icon={<Sparkles className="h-5 w-5" />}
      accent="violet"
      size="lg"
    >
      {/* Safety warning */}
      <div className="mb-4 flex items-start gap-2 rounded-md border border-yellow-600/40 bg-yellow-950/30 px-3 py-2 text-xs text-yellow-300">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>
          All generated content is a <strong>draft placeholder</strong>.{' '}
          It is NOT applied to official game data until you press <strong>Apply</strong>.{' '}
          Apply only opens a temp runtime dialogue — it does not modify seed data.
        </span>
      </div>

      {/* ── Speaker config ────────────────────────────────── */}
      <section className="mb-4">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-violet-300">Speaker</h3>
        <div className="grid grid-cols-2 gap-2">
          <label className="col-span-2 flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">Speaker</span>
            <select
              value={speakerId}
              onChange={(e) => setSpeakerId(e.target.value)}
              className="w-full rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600"
            >
              <optgroup label="NPCs">
                {NPC_SPEAKERS.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.role})</option>
                ))}
              </optgroup>
              <optgroup label="Yokai">
                {YOKAI_SPEAKERS.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.role})</option>
                ))}
              </optgroup>
            </select>
          </label>

          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">Tone</span>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600"
            >
              {TONES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">Max Lines (1–4)</span>
            <input
              type="number"
              min={1}
              max={4}
              value={maxLines}
              onChange={(e) => setMaxLines(Math.max(1, Math.min(4, Number(e.target.value))))}
              className="rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600"
            />
          </label>
        </div>
      </section>

      {/* ── Auto context (read-only) ──────────────────────── */}
      <section className="mb-4">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-violet-300">Context (auto)</h3>
        <div className="grid grid-cols-2 gap-1.5 rounded bg-slate-900/50 px-3 py-2 font-mono text-[10px] text-slate-400">
          <span>Area</span>
          <span className="text-slate-300">{currentAreaId}</span>
          <span>Player Lv</span>
          <span className="text-slate-300">{playerLevel}</span>
          <span>Active Quests</span>
          <span className="text-slate-300">{activeQuestIds.length ? activeQuestIds.join(', ') : '—'}</span>
          <span>Completed</span>
          <span className="text-slate-300">{completedQuestIds.length}</span>
          <span>Party Yokai</span>
          <span className="text-slate-300">{activeYokaiIds.length ? activeYokaiIds.join(', ') : '—'}</span>
          <span>Language</span>
          <span className="text-slate-300">zh-TW</span>
        </div>
      </section>

      {/* ── Generate ─────────────────────────────────────── */}
      <button
        onClick={handleGenerate}
        disabled={generating}
        className="mb-4 flex items-center gap-1.5 rounded-md bg-violet-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-600 disabled:opacity-50"
      >
        <Sparkles className={`h-3.5 w-3.5 ${generating ? 'animate-pulse' : ''}`} />
        {generating ? 'Generating…' : 'Generate Dialogue'}
      </button>

      {error && (
        <div className="mb-3 rounded border border-red-700/40 bg-red-950/30 px-2 py-1.5 font-mono text-[11px] text-red-300">
          {error}
        </div>
      )}

      {/* ── Draft result ──────────────────────────────────── */}
      {draftResult && (
        <section className="space-y-2">
          <div className="rounded border border-violet-700/40 bg-violet-950/20 px-3 py-2">
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold text-violet-400">{draftResult.speakerLabel}</span>
              <EmotionBadge emotion={draftResult.suggestedEmotion} />
              <NextActionBadge action={draftResult.suggestedNextAction} />
              <span className="rounded border border-yellow-700/40 bg-yellow-950/30 px-1.5 py-0.5 text-[10px] font-semibold text-yellow-400">
                needsReview
              </span>
            </div>
            {draftResult.lines.map((line, i) => (
              <p key={i} className={`text-sm text-white ${i > 0 ? 'mt-1' : ''}`}>
                <span className="mr-1.5 font-mono text-[10px] text-slate-500">{i + 1}.</span>
                {line}
              </p>
            ))}
          </div>

          <details className="text-[10px] text-slate-500">
            <summary className="cursor-pointer select-none hover:text-slate-400">Raw metadata ▾</summary>
            <pre className="mt-1 overflow-x-auto rounded bg-slate-900 p-2 text-[9px] leading-relaxed">
              {JSON.stringify(draftResult.metadata, null, 2)}
            </pre>
          </details>

          {/* Apply / Discard */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {selectedSpeaker.type === 'npc' && (
              appliedPermanent ? (
                <span className="flex items-center gap-1 rounded-md bg-violet-950/40 px-3 py-1.5 text-xs font-semibold text-violet-300 border border-violet-700/40">
                  <CheckCircle className="h-3.5 w-3.5" /> Permanently applied to {appliedPermanent}
                </span>
              ) : (
                <button
                  onClick={handleApplyToNpc}
                  className="flex items-center gap-1 rounded-md bg-violet-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-600"
                  title="Permanently replace this NPC's dialogue (saved; editable in the NPC editor)"
                >
                  <CheckCircle className="h-3.5 w-3.5" />
                  Apply to NPC (permanent)
                </button>
              )
            )}
            {!appliedToRuntime ? (
              <button
                onClick={handleApply}
                className="flex items-center gap-1 rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600"
                title="Play once now (not saved)"
              >
                <CheckCircle className="h-3.5 w-3.5" />
                Preview once (temporary)
              </button>
            ) : (
              <span className="flex items-center gap-1 rounded-md bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-emerald-400 border border-emerald-700/40">
                <CheckCircle className="h-3.5 w-3.5" />
                Applied — close panel to see dialogue
              </span>
            )}
            <button
              onClick={handleDiscard}
              className="flex items-center gap-1 rounded-md bg-slate-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-600"
            >
              <XCircle className="h-3.5 w-3.5" />
              Discard
            </button>
          </div>
        </section>
      )}
    </PanelShell>
  );
};
