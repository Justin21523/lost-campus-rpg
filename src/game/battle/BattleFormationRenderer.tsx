import { useBattleStore } from '../../stores/battleStore';
import { useBattleAnimationStore } from '../../stores/battleAnimationStore';
import { resolvePlayerFormation, resolveEnemyFormation } from '../../data/battleFormations';
import { BattleSlotMarker } from './BattleSlotMarker';
import type { SlotMarkerState } from './BattleSlotMarker';
import { BattleParticipantRenderer } from './BattleParticipantRenderer';
import type { BattleSide } from '../../types/battle';

// Phase 68 — renders one side's formation: a slot marker per slot, and a
// participant on each occupied slot (mapped by `slotId`). Players left, enemies
// right (positions come from the formation data).
export function BattleFormationRenderer({ side }: { side: BattleSide }) {
  const participants = useBattleStore((s) => s.participants);
  const activePlayerId = useBattleStore((s) => s.activePlayerId);
  const selectedTargetId = useBattleStore((s) => s.selectedTargetId);
  const legalTargetIds = useBattleStore((s) => s.legalTargetIds);
  const pendingActionType = useBattleStore((s) => s.pendingActionType);
  const confirmTarget = useBattleStore((s) => s.confirmTarget);
  const selectTarget = useBattleStore((s) => s.selectTarget);
  const isPlaying = useBattleAnimationStore((s) => s.isPlaying);

  const sideParts = participants.filter((p) => p.side === side);
  const formation = side === 'player' ? resolvePlayerFormation(sideParts.length) : resolveEnemyFormation(sideParts);

  return (
    <group>
      {formation.slots.map((slot, i) => {
        const occupant = sideParts.find((p) => p.slotId === i);
        const isLegalTarget = !!occupant && legalTargetIds.includes(occupant.battleId);

        let markerState: SlotMarkerState = 'idle';
        if (occupant && side === 'player' && occupant.battleId === activePlayerId) markerState = 'active';
        if (occupant && side === 'enemy' && occupant.isAlive && (isLegalTarget || occupant.battleId === selectedTargetId)) {
          markerState = 'target';
        }

        // While targeting, clicking a legal target confirms it; otherwise clicking
        // a living enemy just sets the default selected target.
        let onClick: (() => void) | undefined;
        if (isPlaying) onClick = undefined; // lock target clicks while an animation plays
        else if (isLegalTarget && pendingActionType) onClick = () => confirmTarget(occupant!.battleId);
        else if (occupant && occupant.side === 'enemy' && occupant.isAlive) onClick = () => selectTarget(occupant.battleId);

        return (
          <group key={slot.id}>
            <BattleSlotMarker position={slot.position} state={markerState} radius={slot.isBossSlot ? 1.5 : 1} />
            {occupant && (
              <BattleParticipantRenderer
                participant={occupant}
                position={slot.position}
                rotation={slot.rotation}
                onClick={onClick}
              />
            )}
          </group>
        );
      })}
    </group>
  );
}
