import { Bug, RefreshCcw, Trash2, X } from 'lucide-react';
import { SPIRIT_SPAWN_RULES, getSpawnRulesForArea } from '../data/spawnRules';
import { usePlayerStore } from '../stores/playerStore';
import { useSpiritSpawnStore } from '../stores/spiritSpawnStore';

interface SpiritSpawnDebugPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SpiritSpawnDebugPanel = ({ isOpen, onClose }: SpiritSpawnDebugPanelProps) => {
  const currentAreaId = usePlayerStore((state) => state.currentAreaId);
  const activeRandomSpawnRuleIds = useSpiritSpawnStore((state) => state.activeRandomSpawnRuleIds);
  const forceSpawnRandomForZone = useSpiritSpawnStore((state) => state.forceSpawnRandomForZone);
  const clearActiveRandomSpawns = useSpiritSpawnStore((state) => state.clearActiveRandomSpawns);
  const areaRules = getSpawnRulesForArea(currentAreaId);

  if (!isOpen) return null;

  return (
    <div className="absolute right-4 top-4 z-[75] w-full max-w-md rounded-lg border border-fuchsia-500/50 bg-slate-950/95 text-white shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-fuchsia-500/30 p-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-black text-fuchsia-200">
            <Bug className="h-5 w-5" /> Spirit Spawn Debug
          </h2>
          <p className="text-xs text-slate-500">{currentAreaId}</p>
        </div>
        <button
          onClick={onClose}
          className="rounded-full p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Close spirit spawn debug panel"
        >
          <X size={18} />
        </button>
      </div>

      <div className="grid gap-3 p-3">
        <div className="flex gap-2">
          <button
            onClick={() => forceSpawnRandomForZone(currentAreaId, SPIRIT_SPAWN_RULES)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-fuchsia-700 px-3 py-2 text-xs font-bold hover:bg-fuchsia-600"
          >
            <RefreshCcw className="h-4 w-4" /> Force Random
          </button>
          <button
            onClick={clearActiveRandomSpawns}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-slate-700 px-3 py-2 text-xs font-bold hover:bg-slate-600"
          >
            <Trash2 className="h-4 w-4" /> Clear Random
          </button>
        </div>

        <section className="rounded-md border border-slate-800 bg-slate-900/70 p-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
            Area spawn rules
          </p>
          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {areaRules.length === 0 && (
              <p className="text-xs text-slate-500">No spawn rules for this area.</p>
            )}
            {areaRules.map((rule) => (
              <div key={rule.id} className="rounded border border-slate-800 bg-slate-950 p-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-bold text-slate-100">{rule.name}</p>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] uppercase text-slate-300">
                    {rule.spawnType}
                  </span>
                </div>
                <p className="mt-1 truncate text-xs text-slate-500">{rule.spiritId}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {rule.behaviorType} · chance {Math.round(rule.spawnChance * 100)}% · time {rule.timeCondition}
                </p>
                {activeRandomSpawnRuleIds.includes(rule.id) && (
                  <p className="mt-1 text-xs font-bold text-fuchsia-300">Active random spawn</p>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-md border border-slate-800 bg-slate-900/70 p-3">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
            Active random rule IDs
          </p>
          <p className="mt-2 break-words text-xs text-slate-500">
            {activeRandomSpawnRuleIds.length > 0 ? activeRandomSpawnRuleIds.join(', ') : 'None'}
          </p>
        </section>
      </div>
    </div>
  );
};
