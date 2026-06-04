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
        // [NEW] 提供選擇，但預設只有一個繼續的選項來推進任務
        choices: [
          {
            id: 'choice_1',
            text: 'I will look for it.',
            nextNodeId: 'node_3'
          }
        ]
      },
      node_3: {
        id: 'node_3',
        speaker: 'Researcher Mina',
        text: 'Thank you! Please be careful.',
        nextNodeId: null
      },
      // [NEW] 隱藏節點：只有當玩家背包中有 'item_research_notes' 時才會透過特定選項進入
      node_secret_thanks: {
        id: 'node_secret_thanks',
        speaker: 'Researcher Mina',
        text: 'Wait, you found the Ancient Research Notes too?! This is a massive breakthrough for our study! Here, take this special snack as a token of my gratitude.',
        choices: [
          {
            id: 'choice_secret',
            text: 'You are welcome. (Receive Chocolate Bar)',
            nextNodeId: null,
            condition: { type: 'hasItem', targetId: 'item_research_notes' },
            effect: { type: 'addItem', itemId: 'item_chocolate_bar' }
          }
        ]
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
        text: 'The ancient lock clicks open. The Rusty Key crumbles in your hand — it has served its purpose. The Old Library awaits.',
        nextNodeId: null
      }
    }
  },
  {
    id: 'dialogue_gate_locked',
    rootNodeId: 'node_1',
    nodes: {
      node_1: {
        id: 'node_1',
        speaker: 'System',
        text: 'The path ahead is sealed. Complete the required task first.',
        nextNodeId: null,
      },
    },
  },
];