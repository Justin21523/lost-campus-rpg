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

  // ---- Phase 14 Side Quest NPCs ----
  {
    id: 'dialogue_gate_guard_haru',
    rootNodeId: 'node_greeting',
    nodes: {
      node_greeting: {
        id: 'node_greeting',
        speaker: 'Gate Guard Haru',
        text: 'The front gate is busy today. I dropped a student badge somewhere nearby while checking the morning route.',
        choices: [
          {
            id: 'choice_accept_badge',
            text: 'I can look for the badge.',
            nextNodeId: 'node_started',
            effect: { type: 'startQuest', questId: 'quest_school_badge_return' },
          },
          {
            id: 'choice_return_badge',
            text: 'I found the Lost Student Badge.',
            nextNodeId: 'node_badge_objective',
            condition: { type: 'hasItem', targetId: 'item_lost_student_badge' },
          },
          {
            id: 'choice_storage_done',
            text: 'The storage door is open now.',
            nextNodeId: 'node_storage_thanks',
            condition: { type: 'doorUnlocked', doorId: 'door_school_storage' },
          },
        ],
      },
      node_started: {
        id: 'node_started',
        speaker: 'Gate Guard Haru',
        text: 'Thank you. Check around the entrance sign and storage wall.',
        nextNodeId: null,
      },
      node_badge_objective: {
        id: 'node_badge_objective',
        speaker: 'Gate Guard Haru',
        text: 'That is the missing badge. I can close this report.',
        choices: [
          {
            id: 'choice_mark_badge_found',
            text: 'Hand over the badge.',
            nextNodeId: 'node_badge_complete',
            effect: {
              type: 'updateObjective',
              questId: 'quest_school_badge_return',
              objectiveId: 'obj_return_lost_student_badge',
            },
          },
        ],
      },
      node_badge_complete: {
        id: 'node_badge_complete',
        speaker: 'Gate Guard Haru',
        text: 'Good work. Take these rice crackers for the road.',
        choices: [
          {
            id: 'choice_complete_badge',
            text: 'Accept the reward.',
            nextNodeId: null,
            effect: { type: 'completeQuest', questId: 'quest_school_badge_return' },
          },
        ],
      },
      node_storage_thanks: {
        id: 'node_storage_thanks',
        speaker: 'Gate Guard Haru',
        text: 'The storage room is safe again. Aki will be relieved.',
        nextNodeId: null,
      },
    },
  },
  {
    id: 'dialogue_shrine_caretaker_emi',
    rootNodeId: 'node_greeting',
    nodes: {
      node_greeting: {
        id: 'node_greeting',
        speaker: 'Caretaker Emi',
        text: 'The shrine path has been restless. I need someone to observe the small bell-like presence near the stones.',
        choices: [
          {
            id: 'choice_accept_shrine',
            text: 'I will observe it.',
            nextNodeId: 'node_started',
            effect: { type: 'startQuest', questId: 'quest_shrine_offering_walk' },
          },
          {
            id: 'choice_report_bell_leaf',
            text: 'I discovered Bell Leaf.',
            nextNodeId: 'node_mark_bell_leaf',
            condition: { type: 'codexDiscovered', yokaiId: 'yokai_bell_leaf_placeholder' },
          },
        ],
      },
      node_started: {
        id: 'node_started',
        speaker: 'Caretaker Emi',
        text: 'Move slowly. The friendlier ones vanish when startled.',
        nextNodeId: null,
      },
      node_mark_bell_leaf: {
        id: 'node_mark_bell_leaf',
        speaker: 'Caretaker Emi',
        text: 'That matches the sound I heard. Please note it in the shrine log.',
        choices: [
          {
            id: 'choice_update_bell_leaf',
            text: 'Record the observation.',
            nextNodeId: 'node_complete_shrine',
            effect: {
              type: 'updateObjective',
              questId: 'quest_shrine_offering_walk',
              objectiveId: 'obj_report_bell_leaf',
            },
          },
        ],
      },
      node_complete_shrine: {
        id: 'node_complete_shrine',
        speaker: 'Caretaker Emi',
        text: 'Thank you. Take this offering tag and some tea.',
        choices: [
          {
            id: 'choice_complete_shrine',
            text: 'Accept the reward.',
            nextNodeId: null,
            effect: { type: 'completeQuest', questId: 'quest_shrine_offering_walk' },
          },
        ],
      },
    },
  },
  {
    id: 'dialogue_vendor_sora',
    rootNodeId: 'node_greeting',
    nodes: {
      node_greeting: {
        id: 'node_greeting',
        speaker: 'Vendor Sora',
        text: 'Receipts keep flying out of the stall and scaring customers. Something is hiding near the crates.',
        choices: [
          {
            id: 'choice_accept_snack',
            text: 'I will check the crates.',
            nextNodeId: 'node_started',
            effect: { type: 'startQuest', questId: 'quest_shopping_snack_run' },
          },
          {
            id: 'choice_report_receipt',
            text: 'The Receipt Sprite is gone.',
            nextNodeId: 'node_mark_snack_report',
            condition: {
              type: 'objectiveCompleted',
              questId: 'quest_shopping_snack_run',
              objectiveId: 'obj_defeat_receipt_sprite',
            },
          },
        ],
      },
      node_started: {
        id: 'node_started',
        speaker: 'Vendor Sora',
        text: 'Please be careful. I left a bean bun near the stall if you need a snack.',
        nextNodeId: null,
      },
      node_mark_snack_report: {
        id: 'node_mark_snack_report',
        speaker: 'Vendor Sora',
        text: 'The street feels lighter already.',
        choices: [
          {
            id: 'choice_update_snack_report',
            text: 'Close the snack stall report.',
            nextNodeId: 'node_complete_snack',
            effect: {
              type: 'updateObjective',
              questId: 'quest_shopping_snack_run',
              objectiveId: 'obj_report_snack_stall',
            },
          },
        ],
      },
      node_complete_snack: {
        id: 'node_complete_snack',
        speaker: 'Vendor Sora',
        text: 'Take a bean bun and this forest pass. The service path should open for you now.',
        choices: [
          {
            id: 'choice_complete_snack',
            text: 'Accept the reward.',
            nextNodeId: null,
            effect: { type: 'completeQuest', questId: 'quest_shopping_snack_run' },
          },
        ],
      },
    },
  },
  {
    id: 'dialogue_forest_ranger_ren',
    rootNodeId: 'node_greeting',
    nodes: {
      node_greeting: {
        id: 'node_greeting',
        speaker: 'Ranger Ren',
        text: 'The forest edge is readable if you know what to watch. I need a simple survey of the root-like presence near the old gate.',
        choices: [
          {
            id: 'choice_accept_forest',
            text: 'I will survey the forest edge.',
            nextNodeId: 'node_started',
            effect: { type: 'startQuest', questId: 'quest_forest_edge_survey' },
          },
          {
            id: 'choice_report_root',
            text: 'I discovered Root Murmur.',
            nextNodeId: 'node_mark_root',
            condition: { type: 'codexDiscovered', yokaiId: 'yokai_root_murmur_placeholder' },
          },
          {
            id: 'choice_accept_miniboss',
            text: 'I can challenge the stump sentinel.',
            nextNodeId: 'node_miniboss_started',
            effect: { type: 'startQuest', questId: 'quest_forest_stump_challenge' },
          },
        ],
      },
      node_started: {
        id: 'node_started',
        speaker: 'Ranger Ren',
        text: 'Use the service gate once you have the pass. Report back after observing Root Murmur.',
        nextNodeId: null,
      },
      node_mark_root: {
        id: 'node_mark_root',
        speaker: 'Ranger Ren',
        text: 'That confirms the survey point. I will file the notes.',
        choices: [
          {
            id: 'choice_update_root',
            text: 'Submit the forest observation.',
            nextNodeId: 'node_complete_forest',
            effect: {
              type: 'updateObjective',
              questId: 'quest_forest_edge_survey',
              objectiveId: 'obj_report_forest_survey',
            },
          },
        ],
      },
      node_complete_forest: {
        id: 'node_complete_forest',
        speaker: 'Ranger Ren',
        text: 'Good survey work. Keep these notes for the research desk.',
        choices: [
          {
            id: 'choice_complete_forest',
            text: 'Accept the notes.',
            nextNodeId: null,
            effect: { type: 'completeQuest', questId: 'quest_forest_edge_survey' },
          },
        ],
      },
      node_miniboss_started: {
        id: 'node_miniboss_started',
        speaker: 'Ranger Ren',
        text: 'Then stay sharp. The Forest Stump Sentinel reacts when approached.',
        nextNodeId: null,
      },
    },
  },
  {
    id: 'dialogue_janitor_aki',
    rootNodeId: 'node_greeting',
    nodes: {
      node_greeting: {
        id: 'node_greeting',
        speaker: 'Janitor Aki',
        text: 'Something is rattling inside the storage room. I need it opened, but I cannot leave my post.',
        choices: [
          {
            id: 'choice_accept_storage',
            text: 'I can open it.',
            nextNodeId: 'node_started',
            effect: { type: 'startQuest', questId: 'quest_storage_key_errand' },
          },
          {
            id: 'choice_report_storage',
            text: 'The storage door is open.',
            nextNodeId: 'node_mark_storage_report',
            condition: { type: 'doorUnlocked', doorId: 'door_school_storage' },
          },
        ],
      },
      node_started: {
        id: 'node_started',
        speaker: 'Janitor Aki',
        text: 'Take this key and check the storage wall by the school entrance.',
        choices: [
          {
            id: 'choice_take_storage_key',
            text: 'Take the Storage Key.',
            nextNodeId: 'node_storage_key_objective',
            effect: { type: 'addItem', itemId: 'item_storage_key' },
          },
        ],
      },
      node_storage_key_objective: {
        id: 'node_storage_key_objective',
        speaker: 'Janitor Aki',
        text: 'That key should fit the lock.',
        choices: [
          {
            id: 'choice_mark_storage_key',
            text: 'I have the key.',
            nextNodeId: null,
            effect: {
              type: 'updateObjective',
              questId: 'quest_storage_key_errand',
              objectiveId: 'obj_take_storage_key',
            },
          },
        ],
      },
      node_mark_storage_report: {
        id: 'node_mark_storage_report',
        speaker: 'Janitor Aki',
        text: 'Thank you. The rattling has stopped.',
        choices: [
          {
            id: 'choice_update_storage_report',
            text: 'Close the storage report.',
            nextNodeId: 'node_complete_storage',
            effect: {
              type: 'updateObjective',
              questId: 'quest_storage_key_errand',
              objectiveId: 'obj_report_storage_room',
            },
          },
        ],
      },
      node_complete_storage: {
        id: 'node_complete_storage',
        speaker: 'Janitor Aki',
        text: 'Take this bean bun. You earned it.',
        choices: [
          {
            id: 'choice_complete_storage',
            text: 'Accept the reward.',
            nextNodeId: null,
            effect: { type: 'completeQuest', questId: 'quest_storage_key_errand' },
          },
        ],
      },
    },
  },

  // ---- Student Lookout (School Rooftop) ----
  {
    id: 'dialogue_student_lookout',
    rootNodeId: 'node_greeting',
    nodes: {
      node_greeting: {
        id: 'node_greeting',
        speaker: 'Student Lookout',
        text: "You made it up here? Most people don't know this door exists. The view is great, but something keeps glowing near the vent shaft at night.",
        choices: [
          {
            id: 'choice_curious',
            text: 'What kind of glow?',
            nextNodeId: 'node_glow_detail',
          },
          {
            id: 'choice_dismiss',
            text: 'Noted. Thanks.',
            nextNodeId: null,
          },
        ],
      },
      node_glow_detail: {
        id: 'node_glow_detail',
        speaker: 'Student Lookout',
        text: "Warm, flickering — like a paper lantern. I think it is a yokai. I have been watching it for weeks but it disappears whenever I get close.",
        nextNodeId: null,
      },
    },
  },

  // ---- Teacher Kato (Old Classroom Floor 1) ----
  {
    id: 'dialogue_teacher_kato',
    rootNodeId: 'node_kato_intro',
    nodes: {
      node_kato_intro: {
        id: 'node_kato_intro',
        speaker: 'Teacher Kato',
        text: 'Ah, a student after all these years. This classroom block has been sealed since the incident. I was the last teacher assigned here. You should not linger too long on the second floor.',
        nextNodeId: 'node_kato_warning',
      },
      node_kato_warning: {
        id: 'node_kato_warning',
        speaker: 'Teacher Kato',
        text: 'The Art Room especially... something drew the yokai there when I was still teaching. Be careful, and look closely at what you find up there.',
        choices: [
          {
            id: 'choice_kato_understood',
            text: "I will be careful.",
            nextNodeId: null,
          },
          {
            id: 'choice_kato_already_explored',
            text: "I already found something strange up there.",
            nextNodeId: 'node_kato_reaction',
            condition: { type: 'worldFlagSet', flag: 'explored_floor2_art_supplies' },
          },
        ],
      },
      node_kato_reaction: {
        id: 'node_kato_reaction',
        speaker: 'Teacher Kato',
        text: "The art supplies? Yes... those brushes were made as offering tools. The yokai left them when the school changed. You have a good eye.",
        nextNodeId: null,
      },
    },
  },

  // ---- Generic exploration discovery (used for all ExplorationPoints) ----
  {
    id: 'dialogue_exploration_discovery',
    rootNodeId: 'node_discovery',
    nodes: {
      node_discovery: {
        id: 'node_discovery',
        speaker: 'You',
        text: 'You take a moment to examine this spot carefully. Something about this place feels significant.',
        nextNodeId: null,
      },
    },
  },

  // ---- Phase 16 NPCs ----

  {
    id: 'dialogue_student_hana',
    rootNodeId: 'node_greeting',
    nodes: {
      node_greeting: {
        id: 'node_greeting',
        speaker: 'Student Hana',
        text: "Oh, you're exploring too? I keep getting lost in this campus. The new classroom block especially — I can never find the right floor.",
        choices: [
          { id: 'choice_hana_ask', text: 'Which floor are you looking for?', nextNodeId: 'node_hana_floor' },
          { id: 'choice_hana_bye', text: 'Good luck.', nextNodeId: null },
        ],
      },
      node_hana_floor: {
        id: 'node_hana_floor',
        speaker: 'Student Hana',
        text: 'Third floor — the rooftop access is up there. But I heard it requires something to get in. Maybe it opens after you do enough research?',
        nextNodeId: null,
      },
    },
  },

  {
    id: 'dialogue_student_rio',
    rootNodeId: 'node_greeting',
    nodes: {
      node_greeting: {
        id: 'node_greeting',
        speaker: 'Student Rio',
        text: "Have you seen the notice board at the student plaza? Something strange appeared on it this morning. A name that doesn't belong to any student registered here.",
        choices: [
          { id: 'choice_rio_strange', text: 'What name?', nextNodeId: 'node_rio_name' },
          { id: 'choice_rio_ignore', text: 'Probably a mistake.', nextNodeId: null },
        ],
      },
      node_rio_name: {
        id: 'node_rio_name',
        speaker: 'Student Rio',
        text: 'I copied it down but lost the paper. It was in some old writing style. Maybe the library would have records.',
        nextNodeId: null,
      },
    },
  },

  {
    id: 'dialogue_librarian_sara',
    rootNodeId: 'node_greeting',
    nodes: {
      node_greeting: {
        id: 'node_greeting',
        speaker: 'Librarian Sara',
        text: 'Welcome. Please keep your voice down. The second floor archive is currently restricted — only accessible to those who have cleared the library of its... disturbances.',
        choices: [
          { id: 'choice_sara_ask', text: 'What kind of disturbances?', nextNodeId: 'node_sara_explain' },
          { id: 'choice_sara_browse', text: "I'll just browse here.", nextNodeId: null },
        ],
      },
      node_sara_explain: {
        id: 'node_sara_explain',
        speaker: 'Librarian Sara',
        text: 'The Old Library Warden. It appeared after the library was sealed. Once that entity is dealt with, I can grant access to the archive. The records up there are... important.',
        nextNodeId: null,
      },
    },
  },

  {
    id: 'dialogue_club_president_dai',
    rootNodeId: 'node_greeting',
    nodes: {
      node_greeting: {
        id: 'node_greeting',
        speaker: 'Club President Dai',
        text: "The club is officially the Paranormal Research Association. Most students think we're just having fun, but we've documented forty-three yokai sightings on this campus.",
        choices: [
          { id: 'choice_dai_join', text: 'Can I join?', nextNodeId: 'node_dai_join' },
          { id: 'choice_dai_info', text: 'Tell me more about the sightings.', nextNodeId: 'node_dai_sightings' },
        ],
      },
      node_dai_join: {
        id: 'node_dai_join',
        speaker: 'Club President Dai',
        text: 'We accept anyone who has discovered at least one yokai. Come back when you have some findings.',
        nextNodeId: null,
      },
      node_dai_sightings: {
        id: 'node_dai_sightings',
        speaker: 'Club President Dai',
        text: 'Mostly concentrated around the old classroom blocks, the library, and the shrine path. The forest edge is completely uncharted.',
        nextNodeId: null,
      },
    },
  },

  {
    id: 'dialogue_cafeteria_nene',
    rootNodeId: 'node_greeting',
    nodes: {
      node_greeting: {
        id: 'node_greeting',
        speaker: 'Staff Nene',
        text: "Today's special isn't on the menu because it vanished. There was a Receipt Sprite near the serving counter this morning. Again. I think it eats the order slips.",
        choices: [
          { id: 'choice_nene_help', text: "I've dealt with those before.", nextNodeId: 'node_nene_help' },
          { id: 'choice_nene_food', text: 'Do you still have food?', nextNodeId: 'node_nene_food' },
        ],
      },
      node_nene_help: {
        id: 'node_nene_help',
        speaker: 'Staff Nene',
        text: "Oh good! It usually appears near the crates on the east side. If you can drive it off, I'll make sure there's something set aside for you.",
        nextNodeId: null,
      },
      node_nene_food: {
        id: 'node_nene_food',
        speaker: 'Staff Nene',
        text: 'Some rice and tea. The spirit took everything with receipts attached, but plain food is fine.',
        nextNodeId: null,
      },
    },
  },

  {
    id: 'dialogue_masked_stranger',
    rootNodeId: 'node_greeting',
    nodes: {
      node_greeting: {
        id: 'node_greeting',
        speaker: '???',
        text: "...",
        choices: [
          { id: 'choice_mask_ask', text: 'Who are you?', nextNodeId: 'node_mask_who' },
          { id: 'choice_mask_leave', text: 'Never mind.', nextNodeId: null },
        ],
      },
      node_mask_who: {
        id: 'node_mask_who',
        speaker: '???',
        text: "Someone who has been watching this campus for a long time. The yokai here are not random. They're drawn to something. You'll understand eventually.",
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
  {
    id: 'dialogue_rest_recovered',
    rootNodeId: 'node_1',
    nodes: {
      node_1: {
        id: 'node_1',
        speaker: 'System',
        text: 'Your team rests for a moment. Everyone feels restored and ready to continue.',
        nextNodeId: null,
      },
    },
  },
];
