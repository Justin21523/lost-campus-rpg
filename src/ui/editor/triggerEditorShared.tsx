/* eslint-disable react-refresh/only-export-components -- shared trigger-editor form helpers (mixed exports) */
import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { SEED_AREAS } from '../../data/areas';
import { getGeneratedAreas } from '../../game/generation/runtime/generatedRuntime';
import { useQuestStore } from '../../stores/questStore';

// Phase 100 — shared form bits for the trigger config sub-editors (keeps each editor small).
export const inp = 'w-full rounded bg-slate-800 px-2 py-1 text-xs text-slate-100';
export const lbl = 'text-[10px] font-semibold uppercase tracking-wide text-slate-400';

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="flex flex-col gap-0.5"><span className={lbl}>{label}</span>{children}</label>
);

export const Check = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
  <label className="col-span-2 flex items-center gap-1.5 text-xs text-slate-400">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-sky-500" /> {label}
  </label>
);

export const csv = (a?: string[]) => (a ?? []).join(', ');
export const parseCsv = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);

export function useAreaIds(): string[] {
  return useMemo(() => [...SEED_AREAS.map((a) => a.id), ...getGeneratedAreas().map((a) => a.id)], []);
}

export function useQuestIds(): string[] {
  const quests = useQuestStore((s) => s.quests);
  return useMemo(() => Object.keys(quests), [quests]);
}
