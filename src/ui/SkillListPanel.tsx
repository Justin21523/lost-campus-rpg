import { Lock } from 'lucide-react';
import type { YokaiDefinition, YokaiInstance } from '../types/yokai';
import { getYokaiSkill } from '../data/yokaiSkills';
import { getUnlockRulesForDefinition } from '../data/yokaiSkillUnlockRules';

interface SkillListPanelProps {
  def: YokaiDefinition;
  inst: YokaiInstance;
}

const TYPE_COLOR: Record<string, string> = {
  attack: 'text-red-300',
  heal: 'text-emerald-300',
  buff: 'text-sky-300',
  debuff: 'text-fuchsia-300',
  shield: 'text-amber-300',
  revive: 'text-rose-300',
  charge: 'text-orange-300',
  exploration: 'text-lime-300',
  quest: 'text-violet-300',
  boss: 'text-pink-300',
  passive: 'text-slate-300',
};

// Phase 36 — lists every skill a yokai can know (own skills + unlock rules),
// marking learned vs locked with the required level.
export const SkillListPanel = ({ def, inst }: SkillListPanelProps) => {
  // Unlock level for each candidate skill = min(skill.requiredLevel, matching rule levels).
  const unlockLevel = new Map<string, number>();
  def.skillIds.forEach((id) => {
    unlockLevel.set(id, getYokaiSkill(id)?.requiredLevel ?? 1);
  });
  getUnlockRulesForDefinition(def).forEach((r) => {
    const prev = unlockLevel.get(r.skillId);
    unlockLevel.set(r.skillId, prev === undefined ? r.level : Math.min(prev, r.level));
  });

  const rows = [...unlockLevel.entries()]
    .map(([id, level]) => ({ skill: getYokaiSkill(id), id, level }))
    .filter((r) => r.skill)
    .sort((a, b) => a.level - b.level);

  return (
    <div className="space-y-1.5">
      {rows.map(({ skill, id, level }) => {
        const learned = inst.learnedSkillIds.includes(id);
        return (
          <div
            key={id}
            className={`rounded-lg border px-3 py-2 ${
              learned ? 'border-slate-700 bg-slate-900/60' : 'border-slate-800 bg-slate-950/60 opacity-70'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className={`truncate text-sm font-semibold ${learned ? 'text-slate-100' : 'text-slate-400'}`}>
                {skill!.name}
              </span>
              <span className={`text-[10px] uppercase tracking-wide ${TYPE_COLOR[skill!.skillType] ?? 'text-slate-400'}`}>
                {skill!.skillType}
              </span>
              <div className="ml-auto shrink-0">
                {learned ? (
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] text-emerald-300">Learned</span>
                ) : (
                  <span className="flex items-center gap-1 rounded bg-slate-800/80 px-1.5 py-0.5 text-[10px] text-slate-400">
                    <Lock className="h-2.5 w-2.5" /> Lv {level}
                  </span>
                )}
              </div>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-400">{skill!.description}</p>
            {(skill!.power > 0 || skill!.cost > 0) && (
              <div className="mt-1 flex gap-3 text-[10px] text-slate-500">
                {skill!.power > 0 && <span>Power {skill!.power}</span>}
                {skill!.cost > 0 && <span>Cost {skill!.cost}</span>}
                {skill!.cooldown > 0 && <span>CD {skill!.cooldown}</span>}
              </div>
            )}
          </div>
        );
      })}
      {rows.length === 0 && <p className="text-xs text-slate-600">No skills defined.</p>}
    </div>
  );
};
