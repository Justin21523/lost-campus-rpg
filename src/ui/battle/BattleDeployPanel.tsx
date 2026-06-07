import { useState } from 'react';
import { X, Swords, Trash2, Wand2 } from 'lucide-react';
import { useYokaiTeamStore } from '../../stores/yokaiTeamStore';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { getYokaiModelProfile } from '../../data/yokaiModelProfiles';
import { TEAM_CAPACITY } from '../../types/yokaiTeam';

// Battle deployment — choose how many yokai fight and where they stand. Writes the
// active party (battles field exactly these, in slot order: 1–3 front, 4–6 back).

const PARTY_SIZE = TEAM_CAPACITY.activeParty; // 6

function yokaiLabel(instanceId: string): { name: string; level: number; color: string } | null {
  const inst = useYokaiRosterStore.getState().getInstance(instanceId);
  if (!inst) return null;
  const def = getYokaiDefinition(inst.yokaiId);
  return {
    name: inst.nickname || def?.commonEnglishName || inst.yokaiId,
    level: inst.level,
    color: def ? getYokaiModelProfile(def.modelProfileId)?.placeholderColor ?? '#38bdf8' : '#38bdf8',
  };
}

export function BattleDeployPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const team = useYokaiTeamStore((s) => s.team);
  const assign = useYokaiTeamStore((s) => s.assign);
  const unassign = useYokaiTeamStore((s) => s.unassign);
  const instances = useYokaiRosterStore((s) => s.instances);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);

  if (!isOpen) return null;

  const party = team.activeParty;
  const deployedCount = party.filter(Boolean).length;
  const onFieldIds = new Set(party.filter(Boolean) as string[]);
  const available = instances.filter((inst) => !onFieldIds.has(inst.instanceId));

  const placeInto = (slot: number, instanceId: string) => {
    assign('activeParty', slot, instanceId);
    setSelectedSlot(null);
  };
  const onPickYokai = (instanceId: string) => {
    const target = selectedSlot ?? party.findIndex((s) => s === null);
    if (target >= 0 && target < PARTY_SIZE) placeInto(target, instanceId);
  };
  const autoFill = () => {
    const pool = instances.map((i) => i.instanceId);
    for (let i = 0; i < PARTY_SIZE; i++) {
      if (!party[i] && pool[i]) assign('activeParty', i, pool[i]);
    }
  };
  const clearAll = () => {
    for (let i = 0; i < PARTY_SIZE; i++) if (party[i]) unassign('activeParty', i);
    setSelectedSlot(null);
  };

  const SlotTile = ({ index }: { index: number }) => {
    const id = party[index];
    const info = id ? yokaiLabel(id) : null;
    const selected = selectedSlot === index;
    return (
      <button
        type="button"
        onClick={() => (id ? unassign('activeParty', index) : setSelectedSlot(selected ? null : index))}
        className={`flex h-24 w-28 flex-col items-center justify-center gap-1 rounded-xl border-2 p-2 text-center transition ${
          selected ? 'border-amber-300 bg-amber-400/10' : info ? 'border-cyan-400/60 bg-slate-800' : 'border-dashed border-white/25 bg-slate-900/60 hover:border-cyan-300'
        }`}
        title={info ? 'Click to remove' : 'Click, then pick a yokai'}
      >
        {info ? (
          <>
            <span className="h-7 w-7 rounded-full" style={{ backgroundColor: info.color }} />
            <span className="text-xs font-bold text-white">{info.name}</span>
            <span className="text-[0.65rem] text-slate-300">Lv.{info.level}</span>
          </>
        ) : (
          <span className="text-xs font-semibold text-slate-400">{selected ? 'Pick a yokai →' : '+ Empty'}</span>
        )}
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-2xl border-2 border-cyan-400/40 bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <h2 className="flex items-center gap-2 text-xl font-black text-cyan-200">
            <Swords className="h-5 w-5" /> Battle Deployment
            <span className="ml-2 rounded-full bg-cyan-500/20 px-2 py-0.5 text-sm font-bold text-cyan-100">{deployedCount}/{PARTY_SIZE} deployed</span>
          </h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          {/* formation slots */}
          <div className="mx-auto w-fit space-y-3">
            <p className="text-center text-xs font-semibold uppercase tracking-wider text-rose-300">Front Row (1–3)</p>
            <div className="flex justify-center gap-3">
              {[0, 1, 2].map((i) => <SlotTile key={i} index={i} />)}
            </div>
            <p className="text-center text-xs font-semibold uppercase tracking-wider text-sky-300">Back Row (4–6)</p>
            <div className="flex justify-center gap-3">
              {[3, 4, 5].map((i) => <SlotTile key={i} index={i} />)}
            </div>
          </div>

          <div className="mt-4 flex justify-center gap-2">
            <button onClick={autoFill} className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-emerald-500">
              <Wand2 className="h-4 w-4" /> Auto-fill
            </button>
            <button onClick={clearAll} className="flex items-center gap-1 rounded-lg bg-slate-700 px-3 py-1.5 text-sm font-bold text-white hover:bg-slate-600">
              <Trash2 className="h-4 w-4" /> Clear
            </button>
          </div>

          {/* available roster */}
          <h3 className="mt-5 mb-2 text-sm font-bold uppercase tracking-wide text-slate-300">
            Available Yokai ({available.length}){selectedSlot !== null ? ` — placing into slot ${selectedSlot + 1}` : ''}
          </h3>
          {available.length === 0 ? (
            <p className="text-sm text-slate-400">No reserve yokai — recruit more, or all are deployed.</p>
          ) : (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {available.map((inst) => {
                const info = yokaiLabel(inst.instanceId);
                if (!info) return null;
                return (
                  <button
                    key={inst.instanceId}
                    type="button"
                    onClick={() => onPickYokai(inst.instanceId)}
                    disabled={deployedCount >= PARTY_SIZE && selectedSlot === null}
                    className="flex items-center gap-2 rounded-lg border border-white/15 bg-slate-800 p-2 text-left transition hover:border-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span className="h-5 w-5 shrink-0 rounded-full" style={{ backgroundColor: info.color }} />
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-bold text-white">{info.name}</span>
                      <span className="text-[0.65rem] text-slate-300">Lv.{info.level}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <p className="mt-4 text-center text-xs text-slate-400">
            Battles field exactly your deployed yokai in these positions. Empty all but one to fight solo.
          </p>
        </div>
      </div>
    </div>
  );
}
