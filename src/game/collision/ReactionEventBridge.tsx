import { useEffect } from 'react';
import { subscribeGameEvent } from './gameEventBus';
import { playSfx, type SfxName } from '../audio/sfxEngine';
import { useDialogueStore } from '../../stores/dialogueStore';

// Phase 10f — make the reaction engine's emit-only `gameEvent` payloads actually do something: a reaction rule's
// `playSound` surfaces as `sound:<name>` and `startDialogue` as `dialogue:<treeId>` on the gameEventBus (the 4d
// contract). This tiny bridge turns those into a procedural SFX / an opened dialogue. Non-visual; mounted once.
const SFX_NAMES = new Set<SfxName>([
  'hit', 'heal', 'levelup', 'recruit', 'evolve', 'milestone', 'victory', 'uiConfirm',
  'collect', 'portal', 'ability', 'super', 'swap',
]);

export const ReactionEventBridge = () => {
  useEffect(() => subscribeGameEvent((e) => {
    if (e.kind !== 'gameEvent') return;
    if (e.payload.startsWith('sound:')) {
      const name = e.payload.slice(6) as SfxName;
      if (SFX_NAMES.has(name)) playSfx(name);
    } else if (e.payload.startsWith('dialogue:')) {
      const treeId = e.payload.slice(9);
      if (treeId) useDialogueStore.getState().startDialogue(treeId);
    }
  }), []);
  return null;
};
