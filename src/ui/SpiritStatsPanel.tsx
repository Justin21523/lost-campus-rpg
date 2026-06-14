import { Sparkles, TrendingUp, X } from 'lucide-react';
import type { StatKey } from '../types/spirit';
import { useSpiritRosterStore } from '../stores/spiritRosterStore';
import { getSpiritDefinition } from '../data/spiritDefinitions';
import { getSpiritModelProfile } from '../data/spiritModelProfiles';
import { expToReachLevel, getSpiritGrowthProfile } from '../data/spiritGrowthProfiles';
import { computeExpReward } from '../data/spiritExpRewards';
import { computeStatsAtLevel } from '../game/spirit/spiritInstanceFactory';
import { autoSave } from '../game/save/autoSave';
import { SkillListPanel } from './SkillListPanel';

interface SpiritStatsPanelProps {
  instanceId: string | null;
  onClose: () => void;
}

const isDev = import.meta.env.DEV;

const STAT_ORDER: StatKey[] = [
  'hp', 'attack', 'defense', 'spirit', 'speed', 'luck',
  'friendshipPower', 'explorationPower', 'bossPower', 'supportPower',
];

const STAT_LABEL: Record<StatKey, string> = {
  hp: 'HP', attack: 'ATK', defense: 'DEF', spirit: 'SPR', speed: 'SPD', luck: 'LCK',
  friendshipPower: 'Friend', explorationPower: 'Explore', bossPower: 'Boss', supportPower: 'Support',
};

export const SpiritStatsPanel = ({ instanceId, onClose }: SpiritStatsPanelProps) => {
  // Subscribe to the instances array so the panel re-renders on exp/level changes.
  const inst = useSpiritRosterStore((s) => s.instances.find((i) => i.instanceId === instanceId));
  const grantExp = useSpiritRosterStore((s) => s.grantExp);

  if (!instanceId || !inst) return null;

  const def = getSpiritDefinition(inst.spiritId);
  if (!def) return null;

  const growth = getSpiritGrowthProfile(def.growthProfileId);
  const model = getSpiritModelProfile(def.modelProfileId);
  const stats = computeStatsAtLevel(def, inst.level);

  const isMax = growth ? inst.level >= growth.maxLevel : false;
  const floor = growth ? expToReachLevel(growth, inst.level) : 0;
  const next = growth ? expToReachLevel(growth, inst.level + 1) : floor + 1;
  const span = Math.max(1, next - floor);
  const into = Math.max(0, inst.exp - floor);
  const pct = isMax ? 100 : Math.min(100, Math.round((into / span) * 100));

  const name = inst.nickname ?? def.commonEnglishName ?? inst.spiritId;

  return (
    <div className="absolute inset-0 z-[55] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md">
      <div className="flex h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-violet-700/50 bg-slate-950/95 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-violet-900/40 via-slate-900 to-slate-900 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="h-5 w-5 shrink-0 rounded-full ring-1 ring-white/20" style={{ backgroundColor: model?.placeholderColor ?? '#888' }} />
            <div>
              <h2 className="text-xl font-bold text-slate-50">{name}</h2>
              <p className="text-xs text-slate-400">
                Lv {inst.level}{isMax ? ' (MAX)' : ''} · {growth?.name ?? def.growthProfileId} · {def.roles.join(' · ')}
              </p>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close stats" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
            <X size={22} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
          {/* EXP bar */}
          <section>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-violet-300">
                <TrendingUp className="h-3.5 w-3.5" /> Experience
              </span>
              <span className="text-slate-400">
                {isMax ? 'Max level' : `${into} / ${span} to Lv ${inst.level + 1}`}
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-all" style={{ width: `${pct}%` }} />
            </div>
            {isDev && (
              <div className="mt-2 flex gap-1.5">
                <button
                  onClick={() => { grantExp(inst.instanceId, computeExpReward('debug'), 'debug'); autoSave(); }}
                  className="flex items-center gap-1.5 rounded-md border border-violet-600/50 bg-violet-600/15 px-2.5 py-1 text-xs text-violet-200 hover:bg-violet-600/25"
                >
                  <Sparkles className="h-3.5 w-3.5" /> +{computeExpReward('debug')} EXP (dev)
                </button>
                <button
                  onClick={() => { grantExp(inst.instanceId, 500, 'debug'); autoSave(); }}
                  className="rounded-md border border-slate-700 bg-slate-800/60 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-800"
                >
                  +500 EXP (dev)
                </button>
              </div>
            )}
          </section>

          {/* Stats grid */}
          <section>
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-violet-300">Stats (Lv {inst.level})</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {STAT_ORDER.map((k) => (
                <div key={k} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-sm">
                  <span className="text-xs text-slate-500">{STAT_LABEL[k]}</span>
                  <span className="font-semibold text-slate-100">{k === 'hp' ? `${inst.currentHp}/${stats.hp}` : stats[k]}</span>
                </div>
              ))}
            </div>
            {growth && (
              <p className="mt-2 text-[11px] text-slate-500">
                Growth per level: {(Object.entries(growth.statGrowthPerLevel) as [StatKey, number][])
                  .map(([k, v]) => `${STAT_LABEL[k]} +${v}`).join(' · ')}
              </p>
            )}
          </section>

          {/* Skills */}
          <section>
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-violet-300">Skills</div>
            <SkillListPanel def={def} inst={inst} />
          </section>
        </div>
      </div>
    </div>
  );
};
