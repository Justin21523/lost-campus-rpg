import { Wand2 } from 'lucide-react';
import type { BattleParticipant, BattleSkill, BattleState } from '../../types/battle';
import { skillAvailability, targetTypeLabel } from '../../game/battle/skillAvailability';

// Phase 69 — one selectable skill, showing name / cost / cooldown / target type /
// description, and (when unusable) the reason it is disabled.
export function BattleSkillButton({
  skill,
  participant,
  state,
  livingEnemies,
  livingAllies,
  onClick,
}: {
  skill: BattleSkill;
  participant: BattleParticipant;
  state: BattleState;
  livingEnemies: number;
  livingAllies: number;
  onClick: () => void;
}) {
  const { disabled, reason } = skillAvailability(participant, skill, state, livingEnemies, livingAllies);
  const cd = participant.cooldowns[skill.id] ?? 0;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={reason}
      className={`flex w-52 flex-col gap-1 rounded-xl border-2 p-2.5 text-left shadow-lg transition ${
        disabled
          ? 'cursor-not-allowed border-white/10 bg-slate-900/60 opacity-55'
          : 'border-sky-400/50 bg-gradient-to-b from-sky-700/70 to-slate-800 hover:border-sky-300'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-sm font-bold text-white">
          <Wand2 className="h-4 w-4 text-sky-300" />{skill.name}
        </span>
        {disabled && reason && (
          <span className="rounded bg-rose-500/30 px-1.5 py-0.5 text-[0.6rem] font-semibold text-rose-100">{reason}</span>
        )}
      </div>

      <p className="text-[0.7rem] leading-tight text-slate-300">{skill.description}</p>

      <div className="flex flex-wrap gap-1 text-[0.6rem] font-semibold text-slate-200">
        <span className="rounded bg-white/10 px-1.5 py-0.5">🎯 {targetTypeLabel(skill.targetType)}</span>
        {skill.cost > 0 && <span className="rounded bg-fuchsia-500/25 px-1.5 py-0.5">⚡ {skill.cost} SP</span>}
        {skill.cooldown > 0 && (
          <span className="rounded bg-amber-500/25 px-1.5 py-0.5">⏳ CD {skill.cooldown}{cd > 0 ? ` (${cd})` : ''}</span>
        )}
        {skill.power > 0 && <span className="rounded bg-white/10 px-1.5 py-0.5">PWR {skill.power}</span>}
      </div>
    </button>
  );
}
