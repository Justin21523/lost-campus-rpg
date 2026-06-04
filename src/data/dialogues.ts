import { DialogueTree } from '../types/dialogue';

export const SEED_DIALOGUES: DialogueTree[] = [
  {
    id: 'dialogue_mina_intro',
    rootNodeId: 'node_1',
    nodes: {
      node_1: {
        id: 'node_1',
        speaker: 'Researcher Mina',
        text: 'Welcome to the campus! Have you seen the old library door? It seems to be locked.',
        nextNodeId: 'node_2'
      },
      node_2: {
        id: 'node_2',
        speaker: 'Researcher Mina',
        text: 'If you find a rusty key nearby, please bring it to me. I will reward you.',
        nextNodeId: null
      }
    }
  },
  {
    id: 'dialogue_door_locked',
    rootNodeId: 'node_1',
    nodes: {
      node_1: {
        id: 'node_1',
        speaker: 'System',
        text: 'The door is locked. You need a key to open it.',
        nextNodeId: null
      }
    }
  },
  {
    id: 'dialogue_door_unlocked',
    rootNodeId: 'node_1',
    nodes: {
      node_1: {
        id: 'node_1',
        speaker: 'System',
        text: 'You used the Rusty Key. The door is now open! (Feature coming in Phase 3)',
        nextNodeId: null
      }
    }
  }
];