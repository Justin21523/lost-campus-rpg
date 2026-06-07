import { useState } from 'react';
import { BookOpen, Download, RefreshCw, Lock, Flag, Swords, HelpCircle, Ghost } from 'lucide-react';
import { PanelShell } from './PanelShell';
import { useWorldContentSummary, buildWorldContentSummary, formatWorldSummaryForPrompt } from '../game/generation/worldMemory';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

function SourceBadge({ source }: { source: 'seed' | 'generated' }) {
  return (
    <span className={`rounded px-1 py-px text-[8px] font-bold uppercase ${
      source === 'generated' ? 'bg-fuchsia-900/40 text-fuchsia-300' : 'bg-slate-800 text-slate-400'
    }`}>{source === 'generated' ? 'gen' : 'seed'}</span>
  );
}

function Count({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/60 px-2 py-1.5 text-center">
      <div className="text-lg font-bold text-slate-100">{value}</div>
      <div className="text-[9px] uppercase tracking-wider text-slate-500">{label}</div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-3">
      <div className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">{title}</div>
      {children}
    </div>
  );
}

export const WorldMemoryPanel = ({ isOpen, onClose }: Props) => {
  const [refreshKey, setRefreshKey] = useState(0);
  const summary = useWorldContentSummary(refreshKey);
  const ot = summary.openThreads;

  if (!isOpen) return null;

  const handleExport = () => {
    const payload = {
      summary: buildWorldContentSummary(),
      promptContext: formatWorldSummaryForPrompt(buildWorldContentSummary()),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `world-memory-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PanelShell
      isOpen={isOpen}
      onClose={onClose}
      title="World Memory"
      subtitle="Continuity summary — what the world already contains"
      accent="slate"
      size="xl"
      icon={<BookOpen className="h-5 w-5 text-cyan-300" />}
      bodyClassName="p-4"
      headerRight={
        <div className="flex items-center gap-2">
          <button onClick={() => setRefreshKey((k) => k + 1)} className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-2.5 py-1 text-[10px] font-semibold text-slate-300 hover:bg-slate-800">
            <RefreshCw className="h-3 w-3" /> Regenerate
          </button>
          <button onClick={handleExport} className="flex items-center gap-1.5 rounded-lg border border-cyan-700/50 bg-cyan-700/15 px-2.5 py-1 text-[10px] font-semibold text-cyan-300 hover:bg-cyan-700/25">
            <Download className="h-3 w-3" /> Export
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Counts */}
        <div className="grid grid-cols-6 gap-2">
          <Count label="Zones" value={summary.counts.zones} />
          <Count label="NPCs" value={summary.counts.npcs} />
          <Count label="Yokai" value={summary.counts.yokai} />
          <Count label="Quests" value={summary.counts.quests} />
          <Count label="Bosses" value={summary.counts.bosses} />
          <Count label="Applied" value={summary.counts.generatedPacks} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Section title={`Zones (${summary.zones.length})`}>
            <div className="max-h-48 space-y-1 overflow-y-auto text-[11px]">
              {summary.zones.map((z) => (
                <div key={z.id} className="flex items-center gap-2 text-slate-300">
                  <SourceBadge source={z.source} />
                  <span className="flex-1 truncate">{z.name}</span>
                  {z.locked && <Lock className="h-3 w-3 shrink-0 text-red-400" />}
                  <span className="text-slate-600">Lv{z.recommendedLevel ?? '?'}</span>
                </div>
              ))}
            </div>
          </Section>

          <Section title={`Yokai (${summary.yokai.length})`}>
            <div className="max-h-48 space-y-1 overflow-y-auto text-[11px]">
              {summary.yokai.map((y) => (
                <div key={y.id} className="flex items-center gap-2 text-slate-300">
                  <SourceBadge source={y.source} />
                  <span className="flex-1 truncate">{y.name}</span>
                  <span className={`text-[9px] ${y.discovered ? 'text-emerald-400' : 'text-slate-600'}`}>
                    {y.discovered ? 'seen' : '—'}
                  </span>
                </div>
              ))}
            </div>
          </Section>

          <Section title={`NPCs (${summary.npcs.length})`}>
            <div className="max-h-40 space-y-1 overflow-y-auto text-[11px]">
              {summary.npcs.map((n) => (
                <div key={n.id} className="flex items-center gap-2 text-slate-300">
                  <SourceBadge source={n.source} />
                  <span className="flex-1 truncate">{n.name} · {n.role}</span>
                </div>
              ))}
            </div>
          </Section>

          <Section title={`Quests (${summary.quests.length})`}>
            <div className="max-h-40 space-y-1 overflow-y-auto text-[11px]">
              {summary.quests.map((q) => (
                <div key={q.id} className="flex items-center gap-2 text-slate-300">
                  <span className="flex-1 truncate">{q.title}</span>
                  <span className="text-[9px] text-slate-500">{q.status}</span>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* Open threads */}
        <Section title="Open Threads">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <ThreadList icon={<Lock className="h-3.5 w-3.5 text-red-400" />} title="Locked Gates"
              items={ot.lockedGates.map((g) => `${g.label} — ${g.requirement}`)} />
            <ThreadList icon={<Swords className="h-3.5 w-3.5 text-orange-400" />} title="Active Boss Hints"
              items={ot.activeBossHints.map((b) => `${b.name}: ${b.hint}`)} />
            <ThreadList icon={<Flag className="h-3.5 w-3.5 text-amber-400" />} title="Unfinished Quests"
              items={ot.unfinishedQuestChains.map((q) => `${q.title} [${q.status}]`)} />
            <ThreadList icon={<HelpCircle className="h-3.5 w-3.5 text-sky-400" />} title="Unresolved Mysteries"
              items={ot.unresolvedMysteries.map((m) => m.label)} />
            <ThreadList icon={<Ghost className="h-3.5 w-3.5 text-fuchsia-400" />} title="Undiscovered Yokai"
              items={ot.undiscoveredYokaiHints.map((y) => `${y.name} (${y.hint})`)} />
          </div>
        </Section>
      </div>
    </PanelShell>
  );
};

function ThreadList({ icon, title, items }: { icon: React.ReactNode; title: string; items: string[] }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
      <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
        {icon} {title} <span className="text-slate-600">({items.length})</span>
      </div>
      {items.length === 0 ? (
        <p className="text-[10px] text-slate-600">none</p>
      ) : (
        <ul className="max-h-32 space-y-0.5 overflow-y-auto">
          {items.slice(0, 20).map((it, i) => (
            <li key={i} className="truncate text-[11px] text-slate-300">• {it}</li>
          ))}
          {items.length > 20 && <li className="text-[10px] text-slate-600">…(+{items.length - 20} more)</li>}
        </ul>
      )}
    </div>
  );
}
