import { X } from 'lucide-react';
import { useBattleStore } from '../../stores/battleStore';
import { getBattleSkill } from '../../data/battleSkills';
import { SEED_ITEMS } from '../../data/items';
import { elementIcon, elementLabel, hasAdvantage } from '../../data/elementAffinity';

// Phase 69 — target picker shown while an action awaits a target. Lists the legal
// targets (driven by the store's `legalTargetIds`); clicking confirms. Works
// alongside Phase 68's 3D click-to-target.
export function BattleTargetSelector() {
  const participants = useBattleStore((s) => s.participants);
  const legalTargetIds = useBattleStore((s) => s.legalTargetIds);
  const selectedTargetId = useBattleStore((s) => s.selectedTargetId);
  const pendingActionType = useBattleStore((s) => s.pendingActionType);
  const pendingSkillId = useBattleStore((s) => s.pendingSkillId);
  const pendingItemId = useBattleStore((s) => s.pendingItemId);
  const activePlayerId = useBattleStore((s) => s.activePlayerId);
  const confirmTarget = useBattleStore((s) => s.confirmTarget);
  const cancelTargeting = useBattleStore((s) => s.cancelTargeting);

  if (!pendingActionType) return null;
  const active = participants.find((p) => p.battleId === activePlayerId);

  const targets = legalTargetIds
    .map((id) => participants.find((p) => p.battleId === id))
    .filter((p): p is NonNullable<typeof p> => !!p && p.isAlive);

  const actionLabel =
    pendingActionType === 'basicAttack'
      ? 'Attack'
      : pendingActionType === 'specialMove'
        ? 'Special'
        : pendingActionType === 'item'
          ? (pendingItemId ? SEED_ITEMS.find((i) => i.id === pendingItemId)?.name ?? 'Item' : 'Item')
          : pendingSkillId
            ? getBattleSkill(pendingSkillId)?.name ?? 'Skill'
            : 'Skill';

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="rounded-lg bg-amber-400/20 px-4 py-1.5 text-sm font-bold text-amber-100">
        {actionLabel} — choose a target
      </span>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {targets.map((p) => {
          const youBeat = !!active && p.side === 'enemy' && hasAdvantage(active.tribe, p.tribe);
          return (
            <button
              key={p.battleId}
              type="button"
              onClick={() => confirmTarget(p.battleId)}
              className={`flex items-center gap-1 rounded-lg border-2 px-3 py-2 text-sm font-semibold transition ${
                p.battleId === selectedTargetId
                  ? 'border-rose-300 bg-rose-500/30'
                  : 'border-white/25 bg-slate-900/80 hover:border-rose-300'
              }`}
            >
              <span title={elementLabel(p.tribe)}>{elementIcon(p.tribe)}</span>
              {p.isBoss ? '★ ' : ''}{p.displayName}
              <span className="ml-1 text-[0.7rem] text-slate-300">{p.currentHp}/{p.maxHp}</span>
              {youBeat && <span className="rounded bg-emerald-500/40 px-1 text-[0.6rem] font-bold text-emerald-50">Adv!</span>}
            </button>
          );
        })}
        <button
          type="button"
          onClick={cancelTargeting}
          className="flex min-h-[2.75rem] items-center gap-1 rounded-lg bg-slate-700 px-3 py-2 text-sm font-bold text-white hover:bg-slate-600"
        >
          <X className="h-4 w-4" /> Cancel
        </button>
      </div>
    </div>
  );
}
