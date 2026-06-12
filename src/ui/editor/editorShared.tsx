/* eslint-disable react-refresh/only-export-components -- shared editor form helpers (mixed exports) */
import { useMemo, type ReactNode } from 'react';
import { useEditorPathStore } from '../../stores/editorPathStore';
import { useEditorAnimationStore } from '../../stores/editorAnimationStore';
import { SEED_AREAS } from '../../data/areas';
import { SEED_NPCS } from '../../data/npcs';
import type { IdOption } from './idPickers';

// Shared form bits for the ported editor sub-panels (keeps each editor small). Pure helpers + the live id/option
// hooks the ported phases need (more are added as later phases land). Ported from the POLI kit.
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

// Live option sources for IdSelect dropdowns. usePathOptions lists the authored curve paths; useAnimationOptions
// is a stub returning [] until the animation editor lands (so the action editor compiles + works).
export function usePathOptions(): IdOption[] {
  const paths = useEditorPathStore((s) => s.paths);
  return useMemo(() => paths.map((p) => ({ id: p.id, label: p.name || p.id })), [paths]);
}
export function useAnimationOptions(): IdOption[] {
  const defs = useEditorAnimationStore((s) => s.definitions);
  return useMemo(() => defs.map((d) => ({ id: d.id, label: d.displayName || d.id })), [defs]);
}
export function useAreaOptions(): IdOption[] {
  return useMemo(() => SEED_AREAS.map((a) => ({ id: a.id, label: a.name })), []);
}
export function useNpcOptions(): IdOption[] {
  return useMemo(() => SEED_NPCS.map((n) => ({ id: n.id, label: n.name })), []);
}
// Dialogue-tree picker — stubbed [] for this fork (dialogue trees come from its own NPC/dialogue system).
export function useDialogueOptions(): IdOption[] {
  return [];
}
