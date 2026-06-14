import { useState } from 'react';
import { Info, Sparkles, Star, Trash2, Users, X } from 'lucide-react';
import { useSpiritRosterStore } from '../stores/spiritRosterStore';
import { useSpiritTeamStore } from '../stores/spiritTeamStore';
import { TEAM_CAPACITY } from '../types/spiritTeam';
import { SPIRIT_DEFINITIONS, getSpiritDefinition } from '../data/spiritDefinitions';
import { getSpiritModelProfile } from '../data/spiritModelProfiles';
import { autoSave } from '../game/save/autoSave';
import { SpiritStatsPanel } from './SpiritStatsPanel';

interface SpiritRosterPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const isDev = import.meta.env.DEV;

const RARITY_STYLE: Record<string, string> = {
  common: 'text-slate-300 border-slate-600',
  uncommon: 'text-emerald-300 border-emerald-600/60',
  rare: 'text-sky-300 border-sky-600/60',
  epic: 'text-fuchsia-300 border-fuchsia-600/60',
  legendary: 'text-amber-300 border-amber-600/60',
  mythic: 'text-rose-300 border-rose-600/60',
  hidden: 'text-violet-300 border-violet-600/60',
};

export const SpiritRosterPanel = ({ isOpen, onClose }: SpiritRosterPanelProps) => {
  const instances = useSpiritRosterStore((s) => s.instances);
  const toggleFavorite = useSpiritRosterStore((s) => s.toggleFavorite);
  const removeInstanceFromRoster = useSpiritRosterStore((s) => s.removeInstance);
  const recruitFromDefinition = useSpiritRosterStore((s) => s.recruitFromDefinition);

  // Phase 35: the active party now lives in the team store (single authority).
  const partySlots = useSpiritTeamStore((s) => s.team.activeParty);
  const assign = useSpiritTeamStore((s) => s.assign);
  const unassign = useSpiritTeamStore((s) => s.unassign);
  const removeInstanceEverywhere = useSpiritTeamStore((s) => s.removeInstanceEverywhere);
  const getAssignment = useSpiritTeamStore((s) => s.getAssignment);

  const [statsInstanceId, setStatsInstanceId] = useState<string | null>(null);

  if (!isOpen) return null;

  const PARTY_SIZE = TEAM_CAPACITY.activeParty;
  const firstEmptyPartySlot = partySlots.findIndex((id) => id === null);
  const removeFromPartySlot = (instanceId: string) => {
    const i = partySlots.indexOf(instanceId);
    if (i >= 0) unassign('activeParty', i);
  };
  const releaseInstance = (instanceId: string) => {
    removeInstanceEverywhere(instanceId);
    removeInstanceFromRoster(instanceId);
  };

  const nameOf = (instanceId: string | null): string => {
    if (!instanceId) return '—';
    const inst = instances.find((i) => i.instanceId === instanceId);
    if (!inst) return '—';
    return inst.nickname ?? getSpiritDefinition(inst.spiritId)?.commonEnglishName ?? inst.spiritId;
  };

  const recruitAll = () => {
    SPIRIT_DEFINITIONS.forEach((d) => recruitFromDefinition(d.id, 'dev'));
    autoSave();
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
      <div className="flex h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-violet-700/50 bg-slate-950/95 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-violet-900/40 via-slate-900 to-slate-900 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 ring-1 ring-violet-400/40">
              <Users className="h-6 w-6 text-violet-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-50">Spirit Roster</h2>
              <p className="text-xs text-slate-400">{instances.length} befriended · party {partySlots.filter(Boolean).length}/{PARTY_SIZE}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isDev && (
              <button
                onClick={recruitAll}
                className="flex items-center gap-1.5 rounded-lg border border-violet-600/50 bg-violet-600/15 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-600/25"
              >
                <Sparkles className="h-3.5 w-3.5" /> Recruit all (dev)
              </button>
            )}
            <button onClick={onClose} aria-label="Close roster" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
              <X size={22} />
            </button>
          </div>
        </div>

        {/* Party slots */}
        <div className="border-b border-slate-800 bg-slate-900/40 px-6 py-3">
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-violet-300">Active Party</div>
          <div className="flex gap-2">
            {partySlots.map((id, i) => (
              <button
                key={i}
                onClick={() => id && removeFromPartySlot(id)}
                className={`flex-1 rounded-lg border px-3 py-2 text-left text-sm ${
                  id ? 'border-violet-500/60 bg-violet-500/10 text-violet-100' : 'border-dashed border-slate-700 bg-slate-900/50 text-slate-600'
                }`}
                title={id ? 'Click to remove from party' : 'Empty slot'}
              >
                <div className="text-[10px] uppercase tracking-wide text-slate-500">Slot {i + 1}</div>
                <div className="truncate font-semibold">{nameOf(id)}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Roster grid */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          {instances.length === 0 ? (
            <p className="py-10 text-center text-slate-500">
              No spirit yet. Observe a spirit in the world (walk up + [E]) to befriend it{isDev ? ', or use “Recruit all (dev)”.' : '.'}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {instances.map((inst) => {
                const def = getSpiritDefinition(inst.spiritId);
                const model = def ? getSpiritModelProfile(def.modelProfileId) : undefined;
                const inParty = getAssignment(inst.instanceId)?.type === 'activeParty';
                const rarity = def?.rarityTier ?? 'common';
                return (
                  <div key={inst.instanceId} className={`rounded-xl border bg-slate-900/70 p-3 ${RARITY_STYLE[rarity] ?? 'border-slate-700'}`}>
                    <div className="flex items-center gap-2">
                      <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ backgroundColor: model?.placeholderColor ?? '#888' }} />
                      <span className="flex-1 truncate font-bold text-slate-100">
                        {inst.nickname ?? def?.commonEnglishName ?? inst.spiritId}
                      </span>
                      <button onClick={() => toggleFavorite(inst.instanceId)} aria-label="Favorite">
                        <Star className={`h-4 w-4 ${inst.isFavorite ? 'fill-amber-400 text-amber-400' : 'text-slate-500'}`} />
                      </button>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                      <span>Lv {inst.level}</span>
                      <span className="capitalize">{rarity}</span>
                    </div>
                    <div className="mt-1 truncate text-[11px] text-slate-400">{def?.roles.join(' · ')}</div>
                    <div className="mt-2 grid grid-cols-3 gap-1 text-center text-[10px] text-slate-300">
                      <div className="rounded bg-slate-800/60 py-1"><div className="text-slate-500">HP</div>{inst.currentHp}</div>
                      <div className="rounded bg-slate-800/60 py-1"><div className="text-slate-500">ATK</div>{def?.baseStats.attack ?? '-'}</div>
                      <div className="rounded bg-slate-800/60 py-1"><div className="text-slate-500">DEF</div>{def?.baseStats.defense ?? '-'}</div>
                    </div>
                    <div className="mt-2 flex gap-1">
                      {inParty ? (
                        <button onClick={() => removeFromPartySlot(inst.instanceId)} className="flex-1 rounded-md border border-violet-600/50 bg-violet-600/15 px-2 py-1 text-xs text-violet-200 hover:bg-violet-600/25">
                          In Party
                        </button>
                      ) : (
                        <button
                          onClick={() => firstEmptyPartySlot >= 0 && assign('activeParty', firstEmptyPartySlot, inst.instanceId)}
                          disabled={firstEmptyPartySlot < 0}
                          className="flex-1 rounded-md border border-slate-700 bg-slate-800/60 px-2 py-1 text-xs text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                        >
                          To Party
                        </button>
                      )}
                      <button onClick={() => setStatsInstanceId(inst.instanceId)} aria-label="Details" title="View stats & skills" className="rounded-md border border-slate-700 bg-slate-800/60 px-2 py-1 text-slate-400 hover:text-violet-300">
                        <Info className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => releaseInstance(inst.instanceId)} aria-label="Release" className="rounded-md border border-slate-700 bg-slate-800/60 px-2 py-1 text-slate-400 hover:text-red-300">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Per-spirit stats & skills (Phase 36) */}
      <SpiritStatsPanel instanceId={statsInstanceId} onClose={() => setStatsInstanceId(null)} />
    </div>
  );
};
