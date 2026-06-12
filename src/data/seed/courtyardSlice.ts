import type { EditorNpc } from '../../types/editorNPC';
import { createDefaultEditorNpc } from '../../types/editorNPC';
import type { DialogueTree } from '../../types/dialogue';
import type { EditorQuest } from '../../types/editorQuest';
import { createDefaultEditorQuest } from '../../types/editorQuest';
import type { PathDefinition } from '../../types/path';
import type { IncidentScenarioDefinition } from '../../types/trafficIncident';

// Phase 8b — a child-friendly yokai-campus vertical slice, seeded by default into area_central_courtyard.
// Exercises the Phase 6/7 systems end-to-end: moving NPCs (6b), multi-tree condition-gated dialogue (6c),
// a rich quest chain (6a) granting coins (7d), a curve path + a recoverable traffic incident (3/6f), and the
// always-on boost pickups. All authored content is GameAdaptation provenance.
const AREA = 'area_central_courtyard';
const MODEL = 'cat_warrior_purple'; // a known-valid yokai model (the default player avatar)

// ── NPCs: each demonstrates a different movement mode; the Guide is a quest giver with two gated trees. ──
export const SLICE_NPCS: EditorNpc[] = [
  {
    ...createDefaultEditorNpc('npc_slice_guide', AREA, [4, 0, 5]),
    displayName: 'Campus Guide', npcType: 'guide', role: 'Guide', color: '#38bdf8', modelAssetId: MODEL,
    interactionLabel: 'Talk to the Guide',
    movement: 'patrol', moveSpeed: 1.6, patrolWaypoints: [[4, 0, 5], [10, 0, 5], [10, 0, 11], [4, 0, 11]],
    startsQuestIds: ['quest_slice_welcome'], completesQuestIds: ['quest_slice_explore'],
    dialogueTreeId: 'dlg_slice_guide_intro', dialogueTreeIds: ['dlg_slice_guide_done', 'dlg_slice_guide_intro'],
  },
  {
    ...createDefaultEditorNpc('npc_slice_wanderer', AREA, [-6, 0, 3]),
    displayName: 'Wandering Spirit', npcType: 'traveler', role: 'Wanderer', color: '#a78bfa', modelAssetId: MODEL,
    interactionLabel: 'Greet the Spirit',
    movement: 'wander', moveSpeed: 1.3, wanderRadius: 10,
    dialogueTreeId: 'dlg_slice_wanderer',
  },
  {
    ...createDefaultEditorNpc('npc_slice_scholar', AREA, [2, 0, -6]),
    displayName: 'Shrine Scholar', npcType: 'researcher', role: 'Scholar', color: '#34d399', modelAssetId: MODEL,
    interactionLabel: 'Ask the Scholar',
    movement: 'schedule', moveSpeed: 1.4,
    schedulePositions: { dawn: [2, 0, -6], day: [8, 0, -4], evening: [-4, 0, -8], night: [2, 0, -6] },
    dialogueTreeId: 'dlg_slice_scholar',
  },
];

// ── Dialogue trees: the Guide owns two — a condition-gated "after the quests" tree (first match wins) and the
// default intro. The others are single trees. ──
export const SLICE_DIALOGUE_TREES: Record<string, DialogueTree> = {
  dlg_slice_guide_intro: {
    id: 'dlg_slice_guide_intro', rootNodeId: 'n1',
    nodes: { n1: { id: 'n1', speaker: 'Campus Guide', text: 'Welcome to the courtyard! Could you go say hi to the Wandering Spirit for me?', nextNodeId: null } },
  },
  dlg_slice_guide_done: {
    id: 'dlg_slice_guide_done', rootNodeId: 'n1', label: 'After the courtyard quests',
    condition: { type: 'questCompleted', targetId: 'quest_slice_explore' },
    nodes: { n1: { id: 'n1', speaker: 'Campus Guide', text: 'You did it — thanks for helping out around campus!', nextNodeId: null } },
  },
  dlg_slice_wanderer: {
    id: 'dlg_slice_wanderer', rootNodeId: 'n1',
    nodes: { n1: { id: 'n1', speaker: 'Wandering Spirit', text: 'Oh, hello! The Guide sent you? How kind of you to wander over.', nextNodeId: null } },
  },
  dlg_slice_scholar: {
    id: 'dlg_slice_scholar', rootNodeId: 'n1',
    nodes: { n1: { id: 'n1', speaker: 'Shrine Scholar', text: 'I move around campus through the day — catch me if you can!', nextNodeId: null } },
  },
};

// ── Quest chain: welcome → explore. Welcome auto-starts explore (nextQuestId); explore is gated on welcome
// (rich prerequisites) and pays coins (7d). ──
export const SLICE_QUESTS: EditorQuest[] = [
  {
    ...createDefaultEditorQuest('quest_slice_welcome'),
    code: 'SLICE_WELCOME', title: 'A Warm Welcome', description: 'The Campus Guide asks you to greet the Wandering Spirit.',
    category: 'side', recommendedLevel: 1, startingNPCId: 'npc_slice_guide',
    objectives: [{ id: 'o1', type: 'talkToNPC', targetId: 'npc_slice_wanderer', requiredCount: 1 }],
    rewards: [{ id: 'r1', type: 'exp', amount: 50 }, { id: 'r2', type: 'currency', amount: 20 }],
    nextQuestId: 'quest_slice_explore',
  },
  {
    ...createDefaultEditorQuest('quest_slice_explore'),
    code: 'SLICE_EXPLORE', title: 'A Campus Errand', description: 'Visit the school entrance and bring back a snack.',
    category: 'side', recommendedLevel: 1, startingNPCId: 'npc_slice_guide',
    objectives: [
      { id: 'o1', type: 'visitArea', targetId: 'area_school_entrance', requiredCount: 1 },
      { id: 'o2', type: 'collectItem', targetId: 'item_chocolate_bar', requiredCount: 1 },
    ],
    rewards: [{ id: 'r1', type: 'exp', amount: 70 }, { id: 'r2', type: 'currency', amount: 30 }],
    prerequisites: [{ type: 'questCompleted', targetId: 'quest_slice_welcome' }],
  },
];

// ── A looped courtyard path (visible road surface optional) — gives the traffic director somewhere to stage. ──
export const SLICE_PATHS: PathDefinition[] = [
  {
    id: 'path_slice_courtyard', name: 'Courtyard Loop', areaId: AREA,
    nodeIds: [], curveType: 'catmullRom', closed: true, defaultSpeed: 4, laneWidth: 2,
    directionMode: 'twoWay', entryNodeIds: [], exitNodeIds: [],
    nodes: [
      { id: 'pn1', position: [-8, 0, -8], tangentMode: 'automatic', speedMultiplier: 1, width: 2 },
      { id: 'pn2', position: [8, 0, -8], tangentMode: 'automatic', speedMultiplier: 1, width: 2 },
      { id: 'pn3', position: [8, 0, 8], tangentMode: 'automatic', speedMultiplier: 1, width: 2 },
      { id: 'pn4', position: [-8, 0, 8], tangentMode: 'automatic', speedMultiplier: 1, width: 2 },
    ],
  },
];

// ── A recoverable traffic incident on that path: blocks the loop + nearby NPCs stop to look; resolves when the
// player reaches it or after 40s (then cleans up). Director-spawned (🎬 Scenarios → Director ON). ──
export const SLICE_SCENARIOS: IncidentScenarioDefinition[] = [
  {
    id: 'scn_slice_courtyard', name: 'Courtyard Tangle', enabled: true, category: 'roadBlock', severity: 2,
    requiredLocationTags: [], minParticipants: 0, maxParticipants: 1,
    cooldown: 45, globalCooldown: 30, maxConcurrentInstances: 1, triggerMode: 'randomWeighted', weight: 1,
    sourceConfidence: 'GameAdaptation',
    setupActions: [
      { type: 'blockRoad', pathId: 'path_slice_courtyard', partial: true },
      { type: 'npcReaction', npcSelector: 'all', reaction: 'stopAndLook' },
    ],
    timeline: [],
    resolutionConditions: [{ type: 'playerReached', radius: 5 }, { type: 'timeout', seconds: 40 }],
    cleanupActions: [],
  },
];
