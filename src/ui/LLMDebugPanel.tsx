import { useState } from 'react';
import { AlertTriangle, Brain, RotateCw, Wifi, WifiOff } from 'lucide-react';
import { PanelShell } from './PanelShell';
import { checkLLMHealth, generateDialogue } from '../services/llmService';
import type { DialogueGenerationResult, LLMProviderStatus } from '../types/llm';
import { usePlayerStore } from '../stores/playerStore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const LLMDebugPanel = ({ isOpen, onClose }: Props) => {
  const currentAreaId = usePlayerStore((s) => s.currentAreaId);

  const [health, setHealth] = useState<LLMProviderStatus | null>(null);
  const [healthLoading, setHealthLoading] = useState(false);
  const [healthError, setHealthError] = useState<string | null>(null);

  const [npcName, setNpcName] = useState('Researcher Mina');
  const [npcRole, setNpcRole] = useState('researcher');
  const [mood, setMood] = useState('neutral');
  const [tone, setTone] = useState('neutral');
  const [questStatus, setQuestStatus] = useState('');
  const [playerProgress, setPlayerProgress] = useState('');
  const [maxLines, setMaxLines] = useState(2);
  const [contextHint, setContextHint] = useState('');
  const [genLoading, setGenLoading] = useState(false);
  const [genResult, setGenResult] = useState<DialogueGenerationResult | null>(null);
  const [genError, setGenError] = useState<string | null>(null);

  const handleCheckHealth = async () => {
    setHealthLoading(true);
    setHealthError(null);
    try {
      const result = await checkLLMHealth();
      setHealth(result);
    } catch (e) {
      setHealthError(e instanceof Error ? e.message : 'Unknown error');
      setHealth(null);
    } finally {
      setHealthLoading(false);
    }
  };

  const handleGenerateDialogue = async () => {
    setGenLoading(true);
    setGenError(null);
    setGenResult(null);
    try {
      const result = await generateDialogue({
        npcId: 'debug_npc',
        npcName,
        npcRole,
        currentAreaId,
        areaName: currentAreaId,
        mood,
        tone,
        questStatus,
        playerProgressSummary: playerProgress,
        maxLines,
        contextHint,
      });
      setGenResult(result);
    } catch (e) {
      setGenError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setGenLoading(false);
    }
  };

  return (
    <PanelShell
      isOpen={isOpen}
      onClose={onClose}
      title="LLM Debug Panel"
      subtitle="Local LLM integration testing — draft output only"
      icon={<Brain className="h-5 w-5" />}
      accent="violet"
      size="lg"
    >
      {/* Safety warning */}
      <div className="mb-4 flex items-start gap-2 rounded-md border border-yellow-600/40 bg-yellow-950/30 px-3 py-2 text-xs text-yellow-300">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>All generated content is a <strong>draft</strong>. It is NOT applied to game data. Review before use.</span>
      </div>

      {/* ── Health ────────────────────────────────────── */}
      <section className="mb-5">
        <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-violet-300">Backend Health</h3>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleCheckHealth}
            disabled={healthLoading}
            className="flex items-center gap-1.5 rounded-md bg-violet-800/60 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-700/60 disabled:opacity-50"
          >
            <RotateCw className={`h-3.5 w-3.5 ${healthLoading ? 'animate-spin' : ''}`} />
            {healthLoading ? 'Checking…' : 'Check Health'}
          </button>
          {health && (
            <span className={`flex items-center gap-1 text-xs ${health.available ? 'text-green-400' : 'text-red-400'}`}>
              {health.available
                ? <Wifi className="h-3.5 w-3.5" />
                : <WifiOff className="h-3.5 w-3.5" />}
              {health.available
                ? `Online — ${health.latencyMs?.toFixed(0) ?? '?'}ms`
                : `Offline${health.error ? ` (${health.error})` : ''}`}
            </span>
          )}
          {health?.modelName?.startsWith('mock') && (
            <span className="rounded border border-violet-800/40 bg-violet-950/50 px-1.5 py-0.5 text-[10px] text-violet-400">
              MOCK MODE
            </span>
          )}
          {healthError && <span className="text-xs text-red-400">{healthError}</span>}
        </div>
        {health && (
          <p className="mt-1.5 font-mono text-[10px] text-slate-500">
            model: {health.modelName} | url: {health.serverUrl}
          </p>
        )}
      </section>

      {/* ── Dialogue test ─────────────────────────────── */}
      <section>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-widest text-violet-300">Test: Generate NPC Dialogue</h3>
        <div className="mb-2 grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">NPC Name</span>
            <input
              value={npcName}
              onChange={(e) => setNpcName(e.target.value)}
              className="rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600"
            />
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">Role</span>
            <input
              value={npcRole}
              onChange={(e) => setNpcRole(e.target.value)}
              className="rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600"
            />
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">Mood</span>
            <select
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              className="rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600"
            >
              {['neutral', 'happy', 'worried', 'suspicious', 'excited', 'tired'].map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">Area (current)</span>
            <input
              value={currentAreaId}
              readOnly
              className="cursor-not-allowed rounded bg-slate-700/40 px-2 py-1 text-xs text-slate-400 outline-none"
            />
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">Tone</span>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600"
            >
              {['neutral', 'friendly', 'serious', 'mysterious', 'urgent'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">Max Lines</span>
            <input
              type="number"
              min={1}
              max={5}
              value={maxLines}
              onChange={(e) => setMaxLines(Number(e.target.value))}
              className="rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600"
            />
          </label>
        </div>
        <div className="mb-2 flex flex-col gap-2">
          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">Quest Status (optional)</span>
            <input
              value={questStatus}
              onChange={(e) => setQuestStatus(e.target.value)}
              placeholder="e.g. InProgress: Find the library key"
              className="w-full rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600"
            />
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="text-[10px] text-slate-400">Player Progress Summary (optional)</span>
            <input
              value={playerProgress}
              onChange={(e) => setPlayerProgress(e.target.value)}
              placeholder="e.g. explored courtyard, unlocked old library"
              className="w-full rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600"
            />
          </label>
        </div>
        <label className="mb-3 flex flex-col gap-0.5">
          <span className="text-[10px] text-slate-400">Context hint (optional)</span>
          <input
            value={contextHint}
            onChange={(e) => setContextHint(e.target.value)}
            placeholder="e.g. player just defeated the library boss"
            className="w-full rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none focus:ring-1 focus:ring-violet-600"
          />
        </label>

        <button
          onClick={handleGenerateDialogue}
          disabled={genLoading}
          className="flex items-center gap-1.5 rounded-md bg-violet-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-600 disabled:opacity-50"
        >
          <Brain className={`h-3.5 w-3.5 ${genLoading ? 'animate-pulse' : ''}`} />
          {genLoading ? 'Generating…' : 'Generate Dialogue'}
        </button>

        {genError && (
          <div className="mt-2 rounded border border-red-700/40 bg-red-950/30 px-2 py-1.5 font-mono text-[11px] text-red-300">
            {genError}
          </div>
        )}

        {genResult && (
          <div className="mt-3 space-y-2">
            <div className="rounded border border-violet-700/40 bg-violet-950/20 px-3 py-2">
              <p className="mb-1 text-[10px] font-bold text-violet-400">{genResult.speakerLabel}</p>
              {genResult.lines.map((line, i) => (
                <p key={i} className="text-sm text-white">{line}</p>
              ))}
            </div>
            <details className="text-[10px] text-slate-500">
              <summary className="cursor-pointer select-none hover:text-slate-400">Raw metadata ▾</summary>
              <pre className="mt-1 overflow-x-auto rounded bg-slate-900 p-2 text-[9px] leading-relaxed">
                {JSON.stringify(genResult.metadata, null, 2)}
              </pre>
            </details>
          </div>
        )}
      </section>
    </PanelShell>
  );
};
