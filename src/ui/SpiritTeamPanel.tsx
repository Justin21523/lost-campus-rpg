import { useState } from 'react';
import { Save, Swords, Trash2, Users, X } from 'lucide-react';
import { useSpiritRosterStore } from '../stores/spiritRosterStore';
import { useSpiritTeamStore } from '../stores/spiritTeamStore';
import { TEAM_CAPACITY } from '../types/spiritTeam';
import type { TeamSlotType } from '../types/spiritTeam';
import { getSpiritDefinition } from '../data/spiritDefinitions';
import { getSpiritModelProfile } from '../data/spiritModelProfiles';
import { PartySlotCard } from './PartySlotCard';
import { CompanionSlotCard } from './CompanionSlotCard';

interface SpiritTeamPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const Section = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
  <section className="space-y-1.5">
    <div className="flex items-baseline gap-2">
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">{title}</h3>
      {hint && <span className="text-[10px] text-slate-500">{hint}</span>}
    </div>
    {children}
  </section>
);

const SLOT_ACCENT: Record<TeamSlotType, string> = {
  activeParty: 'border-violet-500/60 bg-violet-500/10 ring-violet-400/40',
  companion: 'border-sky-500/60 bg-sky-500/10 ring-sky-400/40',
  support: 'border-emerald-500/60 bg-emerald-500/10 ring-emerald-400/40',
  dispatch: 'border-amber-500/60 bg-amber-500/10 ring-amber-400/40',
  bossTeam: 'border-rose-500/60 bg-rose-500/10 ring-rose-400/40',
};

export const SpiritTeamPanel = ({ isOpen, onClose }: SpiritTeamPanelProps) => {
  const instances = useSpiritRosterStore((s) => s.instances);
  const team = useSpiritTeamStore((s) => s.team);
  const presets = useSpiritTeamStore((s) => s.presets);
  const assign = useSpiritTeamStore((s) => s.assign);
  const unassign = useSpiritTeamStore((s) => s.unassign);
  const setCompanion = useSpiritTeamStore((s) => s.setCompanion);
  const getAssignment = useSpiritTeamStore((s) => s.getAssignment);
  const getSupportBonuses = useSpiritTeamStore((s) => s.getSupportBonuses);
  const savePreset = useSpiritTeamStore((s) => s.savePreset);
  const applyPreset = useSpiritTeamStore((s) => s.applyPreset);
  const deletePreset = useSpiritTeamStore((s) => s.deletePreset);

  const [picked, setPicked] = useState<string | null>(null);

  if (!isOpen) return null;

  const instOf = (id: string | null) => (id ? instances.find((i) => i.instanceId === id) : undefined);
  const nameOf = (id: string | null): string => {
    const inst = instOf(id);
    if (!inst) return '—';
    return inst.nickname ?? getSpiritDefinition(inst.spiritId)?.commonEnglishName ?? inst.spiritId;
  };
  const colorOf = (id: string | null): string => {
    const inst = instOf(id);
    const def = inst ? getSpiritDefinition(inst.spiritId) : undefined;
    return (def ? getSpiritModelProfile(def.modelProfileId)?.placeholderColor : undefined) ?? '#888';
  };
  const metaOf = (id: string | null): string | undefined => {
    const inst = instOf(id);
    if (!inst) return undefined;
    const def = getSpiritDefinition(inst.spiritId);
    return `Lv ${inst.level}${def ? ` · ${def.roles[0] ?? ''}` : ''}`;
  };

  const placeInto = (type: TeamSlotType, index: number) => {
    if (!picked) return;
    if (type === 'companion') setCompanion(picked);
    else assign(type, index, picked);
    setPicked(null);
  };

  const bonus = getSupportBonuses();

  const renderRow = (type: Exclude<TeamSlotType, 'companion'>, slots: (string | null)[]) => (
    <div className="flex flex-wrap gap-2">
      {slots.map((id, i) => (
        <PartySlotCard
          key={i}
          label={`Slot ${i + 1}`}
          instanceId={id}
          name={nameOf(id)}
          color={colorOf(id)}
          meta={metaOf(id)}
          droppable={!!picked}
          accent={SLOT_ACCENT[type]}
          onAssign={() => placeInto(type, i)}
          onRemove={() => unassign(type, i)}
        />
      ))}
    </div>
  );

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
      <div className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-violet-700/50 bg-slate-950/95 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-violet-900/40 via-slate-900 to-slate-900 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 ring-1 ring-violet-400/40">
              <Swords className="h-6 w-6 text-violet-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-50">Team Management</h2>
              <p className="text-xs text-slate-400">
                {picked ? `Picked: ${nameOf(picked)} — click a slot to place` : 'Pick a spirit below, then click a slot'}
              </p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close team panel" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X size={22} />
          </button>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[1fr_300px]">
          {/* Left: slot groups */}
          <div className="min-h-0 space-y-5 overflow-y-auto p-5">
            <Section title="Active Party" hint={`${TEAM_CAPACITY.activeParty}-slot wheel · Front (1-3) + Reserve (4-6)`}>
              {renderRow('activeParty', team.activeParty)}
            </Section>

            <Section title="Companion" hint="follows you on the map">
              <CompanionSlotCard
                instanceId={team.companion}
                name={nameOf(team.companion)}
                color={colorOf(team.companion)}
                meta={metaOf(team.companion)}
                droppable={!!picked}
                onAssign={() => placeInto('companion', 0)}
                onRemove={() => setCompanion(null)}
              />
            </Section>

            <Section title="Support" hint={`max ${TEAM_CAPACITY.support} · passive bonuses`}>
              {renderRow('support', team.support)}
              <div className="mt-1 flex flex-wrap gap-2 text-[10px] text-slate-400">
                <span className="rounded bg-slate-800/70 px-2 py-0.5">Exploration range +{bonus.explorationRangeBonus.toFixed(1)}</span>
                <span className="rounded bg-slate-800/70 px-2 py-0.5">Drop rate +{Math.round(bonus.dropRateBonus * 100)}%</span>
                <span className="rounded bg-slate-800/70 px-2 py-0.5">Friendship gain +{Math.round(bonus.friendshipGainBonus * 100)}%</span>
              </div>
            </Section>

            <Section title="Dispatch" hint={`max ${TEAM_CAPACITY.dispatch} · away missions`}>
              {renderRow('dispatch', team.dispatch)}
            </Section>

            <Section title="Boss Team" hint={`max ${TEAM_CAPACITY.bossTeam} · boss battles`}>
              {renderRow('bossTeam', team.bossTeam)}
            </Section>

            {/* Presets */}
            <Section title="Presets" hint="active party + companion + support">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => {
                    const name = window.prompt('Preset name?', `Team ${presets.length + 1}`);
                    if (name) savePreset(name.trim() || `Team ${presets.length + 1}`);
                  }}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                >
                  <Save className="h-3.5 w-3.5" /> Save current
                </button>
                {presets.map((p) => (
                  <span key={p.id} className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/60 py-1 pl-3 pr-1 text-xs">
                    <button onClick={() => applyPreset(p.id)} className="text-slate-200 hover:text-violet-200" title="Apply preset">{p.name}</button>
                    <button onClick={() => deletePreset(p.id)} aria-label="Delete preset" className="rounded p-1 text-slate-500 hover:text-red-300">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {presets.length === 0 && <span className="text-[11px] text-slate-600">No presets saved.</span>}
              </div>
            </Section>
          </div>

          {/* Right: owned roster (picker) */}
          <div className="min-h-0 overflow-y-auto border-l border-slate-800 bg-slate-900/40 p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              <Users className="h-4 w-4" /> Owned ({instances.length})
            </div>
            {instances.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-600">No spirit yet. Befriend some first.</p>
            ) : (
              <div className="space-y-1.5">
                {instances.map((inst) => {
                  const a = getAssignment(inst.instanceId);
                  const isPicked = picked === inst.instanceId;
                  return (
                    <button
                      key={inst.instanceId}
                      onClick={() => setPicked(isPicked ? null : inst.instanceId)}
                      className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left ${
                        isPicked ? 'border-violet-400/70 bg-violet-500/15 ring-1 ring-violet-400/50' : 'border-slate-800 bg-slate-900/60 hover:bg-slate-900'
                      }`}
                    >
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: colorOf(inst.instanceId) }} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-slate-100">{nameOf(inst.instanceId)}</div>
                        <div className="truncate text-[10px] text-slate-500">{metaOf(inst.instanceId)}</div>
                      </div>
                      {a && (
                        <span className="shrink-0 rounded bg-slate-800/80 px-1.5 py-0.5 text-[9px] uppercase text-slate-400">
                          {a.type === 'activeParty' ? 'party' : a.type === 'bossTeam' ? 'boss' : a.type}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
