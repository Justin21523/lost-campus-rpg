import type { EditorEncounter } from '../../types/editorEncounter';
import { useBattleStore } from '../../stores/battleStore';
import { buildEnemyParticipants, buildPlayerParticipants } from './buildParticipants';
import { useEditorEncounterStore } from '../../stores/editorEncounterStore';

// Phase 92 — start a multi-enemy Editor encounter: build one participant per team slot
// (per-slot level / boss / AI profile), mark it the active encounter (so the deep-wiring
// accessors apply its dialogue / boss phases / formation), and start the battle.
export function startEditorEncounter(enc: EditorEncounter): boolean {
  if (useBattleStore.getState().state !== 'idle') return false;
  if (enc.enemyTeam.length === 0) return false;

  const enemyParticipants = enc.enemyTeam
    .map((slot, i) => {
      const built = buildEnemyParticipants([slot.yokaiId], { level: slot.level, forceBoss: slot.isBoss });
      const p = built[0];
      if (!p) return null;
      return { ...p, battleId: `e${i}`, slotId: i, behaviorProfileId: slot.behaviorProfileId };
    })
    .filter((p): p is NonNullable<typeof p> => p !== null);
  if (enemyParticipants.length === 0) return false;

  useEditorEncounterStore.getState().setActiveEncounter(enc.id);
  useBattleStore.getState().startBattle({
    playerParticipants: buildPlayerParticipants(),
    enemyParticipants,
    // Phase 100 — non-defeat-all win condition from the editor.
    ...(enc.winCondition ? { config: { winCondition: enc.winCondition } } : {}),
  });
  return true;
}
