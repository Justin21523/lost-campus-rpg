import { DialogueTree } from '../types/dialogue';

export const SEED_DIALOGUES: DialogueTree[] = [
  // ---- Researcher Mina ----
  // InteractionHandler selects the entry node based on quest state.
  // Root (node_first_meeting) is used on first encounter.
  {
    id: 'dialogue_mina',
    rootNodeId: 'node_first_meeting',
    nodes: {
      node_first_meeting: {
        id: 'node_first_meeting',
        speaker: 'Researcher Mina',
        text: "Ah, a new face! I'm Researcher Mina. I've been trying to access the old library, but it's sealed tight. I found a reference to a Rusty Key that might open it...",
        nextNodeId: 'node_quest_offer',
      },
      node_quest_offer: {
        id: 'node_quest_offer',
        speaker: 'Researcher Mina',
        text: 'Could you help me search for it? It should be somewhere in the courtyard. I would be very grateful!',
        choices: [
          {
            id: 'choice_accept',
            text: "Sure, I'll look for it.",
            nextNodeId: 'node_accepted',
            effect: { type: 'startQuest', questId: 'quest_unlock_old_library' },
          },
          {
            id: 'choice_decline',
            text: 'Not right now.',
            nextNodeId: 'node_declined',
          },
        ],
      },
      node_accepted: {
        id: 'node_accepted',
        speaker: 'Researcher Mina',
        text: 'Wonderful! Please be careful out there. The courtyard can be unpredictable.',
        nextNodeId: null,
      },
      node_declined: {
        id: 'node_declined',
        speaker: 'Researcher Mina',
        text: "I understand. Come find me if you change your mind!",
        nextNodeId: null,
      },
      // Entry point when quest is InProgress and player has no key yet
      node_no_key_yet: {
        id: 'node_no_key_yet',
        speaker: 'Researcher Mina',
        text: 'Any luck finding the Rusty Key? It should be somewhere in the courtyard... Look around carefully!',
        nextNodeId: null,
      },
      // Entry point when player has the Rusty Key
      node_key_found: {
        id: 'node_key_found',
        speaker: 'Researcher Mina',
        text: "You found the Rusty Key! Incredible! Now try using it on the library door — it's to the north of the courtyard. This could finally unlock our research!",
        nextNodeId: null,
      },
      // Entry point after quest is completed
      node_completed: {
        id: 'node_completed',
        speaker: 'Researcher Mina',
        text: 'The library is open now, thanks to you! Strange energy seems to gather here... I sense this is only the beginning of something much larger.',
        choices: [
          {
            id: 'choice_notes',
            text: 'I also found some Ancient Research Notes inside.',
            nextNodeId: 'node_secret_thanks',
            condition: { type: 'hasItem', targetId: 'item_research_notes' },
          },
          {
            id: 'choice_welcome',
            text: "You're welcome. I'll keep exploring.",
            nextNodeId: 'node_farewell',
          },
        ],
      },
      node_secret_thanks: {
        id: 'node_secret_thanks',
        speaker: 'Researcher Mina',
        text: "Wait — you found the Ancient Research Notes too?! This is a massive breakthrough for our study! Here, take this special snack as a token of my gratitude.",
        choices: [
          {
            id: 'choice_thanks',
            text: 'Thank you! (Receive Chocolate Bar)',
            nextNodeId: null,
            effect: { type: 'addItem', itemId: 'item_chocolate_bar' },
          },
        ],
      },
      node_farewell: {
        id: 'node_farewell',
        speaker: 'Researcher Mina',
        text: 'Your help means everything to this research. The campus holds many more secrets — stay curious!',
        nextNodeId: null,
      },
    },
  },

  // ---- Whisper: Codex Tutorial ----
  {
    id: 'dialogue_whisper_tutorial',
    rootNodeId: 'node_greeting',
    nodes: {
      node_greeting: {
        id: 'node_greeting',
        speaker: 'Whisper',
        text: "Ahh, greetings! I am Whisper — a Yo-kai assigned to assist with your campus research. You can see me because of your latent sensitivity to Yo-kai energy. Allow me to explain the Codex system!",
        nextNodeId: 'node_codex_intro',
      },
      node_codex_intro: {
        id: 'node_codex_intro',
        speaker: 'Whisper',
        text: 'The Codex records every Yo-kai you encounter. Speak to people, explore the campus, and interact with unusual phenomena — that is how you discover new entries. Each entry contains research notes and verification data.',
        choices: [
          {
            id: 'choice_how_open',
            text: 'How do I open the Codex?',
            nextNodeId: 'node_how_to_open',
          },
          {
            id: 'choice_already_found',
            text: "I've already discovered some Yo-kai!",
            nextNodeId: 'node_already_found',
            condition: { type: 'codexDiscovered', yokaiId: 'yokai_jibanyan_placeholder' },
          },
          {
            id: 'choice_farewell',
            text: "Thanks, that's all I needed.",
            nextNodeId: 'node_farewell',
          },
        ],
      },
      node_how_to_open: {
        id: 'node_how_to_open',
        speaker: 'Whisper',
        text: 'Simply press [C] on your keyboard! You can review every Yo-kai you have discovered, including their research notes, tribe data, and verification status. Quite scholarly, if I do say so myself!',
        nextNodeId: null,
      },
      node_already_found: {
        id: 'node_already_found',
        speaker: 'Whisper',
        text: 'Oh my — you have already discovered Yo-kai entries! You are quite the quick researcher. Keep exploring — there are more Yo-kai on this campus than most people realise.',
        nextNodeId: null,
      },
      node_farewell: {
        id: 'node_farewell',
        speaker: 'Whisper',
        text: 'Of course! I will always be here if you need guidance. Do remember to check your Codex regularly — and press [M] to see a map of the campus zones!',
        nextNodeId: null,
      },
    },
  },

  // ---- System Dialogues ----
  {
    id: 'dialogue_door_locked',
    rootNodeId: 'node_1',
    nodes: {
      node_1: {
        id: 'node_1',
        speaker: 'System',
        text: 'The door is locked. You need a key to open it.',
        nextNodeId: null,
      },
    },
  },
  {
    id: 'dialogue_door_unlocked',
    rootNodeId: 'node_1',
    nodes: {
      node_1: {
        id: 'node_1',
        speaker: 'System',
        text: 'The ancient lock clicks open. The Rusty Key crumbles in your hand — it has served its purpose. The Old Library awaits.',
        nextNodeId: null,
      },
    },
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
