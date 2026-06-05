import type { ReactNode } from 'react';
import { X } from 'lucide-react';

export type PanelSize = 'sm' | 'md' | 'lg' | 'xl';
export type PanelAccent = 'slate' | 'cyan' | 'violet' | 'amber' | 'rose' | 'emerald' | 'sky';

interface PanelShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  size?: PanelSize;
  accent?: PanelAccent;
  headerRight?: ReactNode;
  bodyClassName?: string;
  children: ReactNode;
}

const SIZE: Record<PanelSize, string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-3xl',
  xl: 'max-w-6xl',
};

const ACCENT: Record<PanelAccent, { border: string; header: string; icon: string; title: string }> = {
  slate: { border: 'border-slate-700/60', header: 'from-slate-800/60', icon: 'bg-slate-500/15 ring-slate-400/40 text-slate-200', title: 'text-slate-50' },
  cyan: { border: 'border-cyan-700/50', header: 'from-cyan-900/40', icon: 'bg-cyan-500/15 ring-cyan-400/40 text-cyan-300', title: 'text-slate-50' },
  violet: { border: 'border-violet-700/50', header: 'from-violet-900/40', icon: 'bg-violet-500/15 ring-violet-400/40 text-violet-300', title: 'text-slate-50' },
  amber: { border: 'border-amber-700/50', header: 'from-amber-900/30', icon: 'bg-amber-500/15 ring-amber-400/40 text-amber-300', title: 'text-slate-50' },
  rose: { border: 'border-rose-700/50', header: 'from-rose-900/30', icon: 'bg-rose-500/15 ring-rose-400/40 text-rose-300', title: 'text-slate-50' },
  emerald: { border: 'border-emerald-700/50', header: 'from-emerald-900/30', icon: 'bg-emerald-500/15 ring-emerald-400/40 text-emerald-300', title: 'text-slate-50' },
  sky: { border: 'border-sky-700/50', header: 'from-sky-900/40', icon: 'bg-sky-500/15 ring-sky-400/40 text-sky-300', title: 'text-slate-50' },
};

// Phase 45 — shared website-style modal shell. Backdrop click + Esc (App) close;
// gradient header with icon/title/subtitle; scrollable body. Content goes in children.
export const PanelShell = ({
  isOpen, onClose, title, subtitle, icon, size = 'lg', accent = 'slate', headerRight, bodyClassName, children,
}: PanelShellProps) => {
  if (!isOpen) return null;
  const a = ACCENT[accent];
  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className={`flex max-h-[86vh] w-full ${SIZE[size]} flex-col overflow-hidden rounded-2xl border ${a.border} bg-slate-950/95 shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className={`flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r ${a.header} via-slate-900 to-slate-900 px-5 py-3.5`}>
          <div className="flex min-w-0 items-center gap-3">
            {icon && (
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${a.icon}`}>{icon}</div>
            )}
            <div className="min-w-0">
              <h2 className={`truncate text-lg font-bold ${a.title}`}>{title}</h2>
              {subtitle && <p className="truncate text-xs text-slate-400">{subtitle}</p>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {headerRight}
            <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
              <X size={20} />
            </button>
          </div>
        </header>
        <div className={`min-h-0 flex-1 overflow-y-auto ${bodyClassName ?? 'p-5'}`}>{children}</div>
      </div>
    </div>
  );
};
