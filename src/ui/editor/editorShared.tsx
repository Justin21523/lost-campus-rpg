/* eslint-disable react-refresh/only-export-components -- shared editor form helpers (mixed exports) */
import type { ReactNode } from 'react';

// Shared form bits for the ported editor sub-panels (keeps each editor small). Pure helpers only — live
// id/option hooks (areas/npcs/paths) are added here as the phases that need them land. Ported from the POLI kit.
export const inp = 'w-full rounded bg-slate-800 px-2 py-1 text-xs text-slate-100';
export const lbl = 'text-[10px] font-semibold uppercase tracking-wide text-slate-400';

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="flex flex-col gap-0.5"><span className={lbl}>{label}</span>{children}</label>
);

export const Check = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
  <label className="flex items-center gap-1.5 text-xs text-slate-300">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-sky-500" /> {label}
  </label>
);

export const csv = (a?: string[]) => (a ?? []).join(', ');
export const parseCsv = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);
