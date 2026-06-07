import type { ReactNode } from 'react';
import {
  Wand2, PackagePlus, Compass, BookOpen, PawPrint, Bug, ScrollText, MessagesSquare, FlaskConical, Cpu, ClipboardList,
} from 'lucide-react';
import { PanelShell } from './PanelShell';
import { useUiStore, type PanelId } from '../stores/uiStore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

interface Tool {
  id: PanelId;
  label: string;
  desc: string;
  icon: ReactNode;
}

// Phase 58 — single hub for every LLM-powered tool, so you don't need F-keys.
const TOOLS: Tool[] = [
  { id: 'worldPackGenerator', label: 'World Pack Generator', desc: 'Generate world / indoor / outdoor packs', icon: <PackagePlus className="h-5 w-5" /> },
  { id: 'campaignDirector', label: 'Campaign Director', desc: 'Suggest + one-click generate the next level', icon: <Compass className="h-5 w-5" /> },
  { id: 'yokaiDesigner', label: 'Yokai Designer', desc: 'Design playable generated yokai', icon: <PawPrint className="h-5 w-5" /> },
  { id: 'generatedYokaiReview', label: 'Yokai Review', desc: 'Inspect / delete / export generated yokai', icon: <ClipboardList className="h-5 w-5" /> },
  { id: 'worldMemory', label: 'World Memory', desc: 'Continuity summary + open threads', icon: <BookOpen className="h-5 w-5" /> },
  { id: 'worldPackDebug', label: 'World Pack Debug', desc: 'Validate a sample pack', icon: <Bug className="h-5 w-5" /> },
  { id: 'llmQuest', label: 'Quest Drafts', desc: 'LLM quest draft generator', icon: <ScrollText className="h-5 w-5" /> },
  { id: 'llmDialogue', label: 'Dialogue Drafts', desc: 'LLM dialogue draft generator', icon: <MessagesSquare className="h-5 w-5" /> },
  { id: 'llmAssistant', label: 'Content Assistant', desc: 'LLM content assistant', icon: <FlaskConical className="h-5 w-5" /> },
  { id: 'llmDebug', label: 'LLM Debug', desc: 'Raw LLM endpoint tester', icon: <Cpu className="h-5 w-5" /> },
];

export const AiToolsPanel = ({ isOpen, onClose }: Props) => {
  const togglePanel = useUiStore((s) => s.togglePanel);
  if (!isOpen) return null;

  return (
    <PanelShell
      isOpen={isOpen}
      onClose={onClose}
      title="AI Tools"
      subtitle="All LLM-powered generators in one place — click to open"
      accent="violet"
      size="lg"
      icon={<Wand2 className="h-5 w-5 text-violet-300" />}
      bodyClassName="p-4"
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            onClick={() => togglePanel(t.id)}
            className="flex items-start gap-3 rounded-xl border border-slate-700 bg-slate-900/70 p-3 text-left transition-colors hover:border-violet-500/60 hover:bg-slate-900"
          >
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/30">
              {t.icon}
            </span>
            <span>
              <span className="block text-sm font-bold text-slate-100">{t.label}</span>
              <span className="block text-[11px] text-slate-400">{t.desc}</span>
            </span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-[10px] text-slate-600">Tip: click a tool again (here or on the dock) to collapse it.</p>
    </PanelShell>
  );
};
