import type { EditorNpc } from '../../../types/editorNPC';
import { createDefaultEditorNpc } from '../../../types/editorNPC';
import type { DialogueTree } from '../../../types/dialogue';
import type { EditorQuest } from '../../../types/editorQuest';
import { createDefaultEditorQuest } from '../../../types/editorQuest';
import { CAMPUS_AREAS, MODEL_POOL } from './campusAreas';

// Phase 10e — the "Spirit Album", a hand-polished flagship questline (richer than the templated campus pack):
// a named Album Keeper in the courtyard with a multi-node BRANCHING dialogue tree (choices with effects), and a
// 2-stage discover-the-campus-yokai campaign rewarding coins + a completion flag. All into the editor stores →
// editable in Edit Mode. Integrates yokai discovery (the firstSeen campus yokai).
const COURTYARD = 'area_central_courtyard';
const TOTAL_YOKAI = CAMPUS_AREAS.reduce((n, a) => n + a.yokaiIds.length, 0); // 12 across the campus
const KEEPER_ID = 'npc_album_keeper';
const TREE_ID = 'dlg_album_keeper';
const Q1 = 'quest_spirit_album_1';
const Q2 = 'quest_spirit_album_2';

// Rich branching tree. The Keeper offers the album in-conversation (the "accept" choice fires startQuest), so
// it plays the authored tree rather than the generic offer flow (→ the NPC has NO startsQuestIds).
const KEEPER_TREE: DialogueTree = {
  id: TREE_ID, rootNodeId: 'root', allowLoop: true, // the info node loops back to root
  nodes: {
    root: {
      id: 'root', speaker: 'Album Keeper', emotion: 'happy',
      text: 'Greetings! I keep the Spirit Album — a record of every yokai on campus. Care to help me fill it?',
      choices: [
        { id: 'c_info', text: 'What is the Spirit Album?', nextNodeId: 'info' },
        { id: 'c_accept', text: "I'd love to help.", nextNodeId: 'accepted', effect: { type: 'startQuest', questId: Q1 } },
        { id: 'c_later', text: 'Maybe another time.', nextNodeId: null },
      ],
    },
    info: {
      id: 'info', speaker: 'Album Keeper', emotion: 'thinking',
      text: 'Spirits appear all over campus — by the forest, the shrine, the shopping street, even the back alley. Find and befriend them, and their page fills in.',
      choices: [{ id: 'c_back', text: 'I see.', nextNodeId: 'root' }],
    },
    accepted: {
      id: 'accepted', speaker: 'Album Keeper', emotion: 'excited',
      text: 'Wonderful! Discover a few spirits to start, then come back and tell me how it goes.',
      nextNodeId: null,
    },
  },
};

export const ALBUM_NPCS: EditorNpc[] = [
  {
    ...createDefaultEditorNpc(KEEPER_ID, COURTYARD, [-3, 0, 4]),
    displayName: 'Album Keeper', npcType: 'researcher', role: 'Keeper of the Spirit Album', color: '#fbbf24',
    modelAssetId: MODEL_POOL[0], interactionLabel: 'Talk to the Album Keeper',
    description: 'Hand-authored flagship NPC (Spirit Album questline).',
    dialogueTreeId: TREE_ID, dialogueTreeIds: [TREE_ID],
    // No startsQuestIds — the rich dialogue's accept choice starts the quest instead of the generic offer flow.
  },
];

export const ALBUM_TREES: Record<string, DialogueTree> = { [TREE_ID]: KEEPER_TREE };

export const ALBUM_QUESTS: EditorQuest[] = [
  {
    ...createDefaultEditorQuest(Q1),
    code: 'SPIRIT_ALBUM_1', title: 'The Spirit Album', description: 'Help the Album Keeper by discovering a few campus spirits.',
    category: 'main', recommendedLevel: 1,
    objectives: [{ id: 'o1', type: 'discoverYokai', requiredCount: 3, description: 'Discover 3 campus spirits' }],
    rewards: [{ id: 'r1', type: 'exp', amount: 80 }, { id: 'r2', type: 'currency', amount: 40 }],
    nextQuestId: Q2,
  },
  {
    ...createDefaultEditorQuest(Q2),
    code: 'SPIRIT_ALBUM_2', title: 'A Full Album', description: 'Complete the Spirit Album by discovering every campus spirit.',
    category: 'main', recommendedLevel: 2,
    objectives: [{ id: 'o1', type: 'discoverYokai', requiredCount: Math.max(4, TOTAL_YOKAI), description: `Discover all ${TOTAL_YOKAI} campus spirits` }],
    rewards: [
      { id: 'r1', type: 'exp', amount: 200 }, { id: 'r2', type: 'currency', amount: 120 },
      { id: 'r3', type: 'worldFlag', targetId: 'spirit_album_complete' },
    ],
    prerequisites: [{ type: 'questCompleted', targetId: Q1 }],
  },
];
