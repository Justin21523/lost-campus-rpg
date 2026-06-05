import type { GeneratedWorldPackDraft } from '../../types/generatedWorld';
import { DEFAULT_CONTENT_BUDGET } from '../../types/generatedWorld';

// ─────────────────────────────────────────────────────────────────────────────
// SAMPLE: "Mist Harbor Test Zone"
// This is a hand-authored test fixture that mimics what an LLM world pack
// generation prompt would produce. All content is needsReview:true and
// is NOT applied to the game world — it is only used by the debug panel.
// ─────────────────────────────────────────────────────────────────────────────

export const SAMPLE_WORLD_PACK_DRAFT: GeneratedWorldPackDraft = {
  id: 'pack_mist_harbor_test',
  title: 'Mist Harbor Test Zone',
  description:
    'A foggy waterfront district at the edge of campus, haunted by marine-themed yokai. ' +
    'Generated as a schema validation fixture — not an official game area.',
  theme: 'maritime_mystery',
  biomeType: 'coastal',
  recommendedLevel: 5,
  contentStatus: 'draft',

  metadata: {
    generatedBy: 'manual-seed',
    modelName: 'fixture-v1',
    promptVersion: 'world-pack-prompt-v1',
    generatedAt: '2026-06-05T00:00:00.000Z',
    source: 'llm',
    needsReview: true,
    safetyNotes: [
      'All yokai spawns are LLM-created stubs marked Speculative.',
      'No official assets referenced.',
      'Travel gate connects to existing world zone — requires human review.',
    ],
    designIntent:
      'Test that the Phase 49 world pack schema and validator work end-to-end with realistic content.',
  },

  contentBudget: DEFAULT_CONTENT_BUDGET,

  // ── Zones ──────────────────────────────────────────────────────────────────
  zones: [
    {
      id: 'zone_mist_harbor_test',
      name: 'Mist Harbor',
      description: 'A foggy waterfront area with weathered docks and mysterious sailors.',
      biomeType: 'coastal',
      bounds: { minX: -30, maxX: 30, minZ: -30, maxZ: 30 },
      spawnPoint: [0, 0, 0],
      ambientTheme: 'fog_harbor',
      needsReview: true,
    },
  ],

  // ── Terrain ────────────────────────────────────────────────────────────────
  terrainPatches: [
    {
      id: 'terrain_harbor_ground',
      zoneId: 'zone_mist_harbor_test',
      terrainType: 'ground',
      position: [0, 0, 0],
      size: [60, 60],
      material: 'cobblestone',
      needsReview: true,
    },
    {
      id: 'terrain_harbor_water',
      zoneId: 'zone_mist_harbor_test',
      terrainType: 'water',
      position: [0, -0.5, -25],
      size: [60, 10],
      heightOffset: -0.5,
      material: 'shallow_water',
      needsReview: true,
    },
  ],

  // ── Buildings ──────────────────────────────────────────────────────────────
  buildings: [
    {
      id: 'bld_harbor_lighthouse',
      zoneId: 'zone_mist_harbor_test',
      label: 'Old Lighthouse',
      position: [10, 0, 10],
      size: [4, 12, 4],
      buildingType: 'outdoor_structure',
      enterable: true,
      linkedRoomIds: ['room_lighthouse_base', 'room_lighthouse_top'],
      needsReview: true,
    },
    {
      id: 'bld_harbor_fishingshack',
      zoneId: 'zone_mist_harbor_test',
      label: 'Fisherman\'s Shack',
      position: [-10, 0, 5],
      size: [6, 3, 5],
      buildingType: 'generic',
      enterable: true,
      linkedRoomIds: ['room_shack_main', 'room_shack_storage'],
      needsReview: true,
    },
  ],

  // ── Rooms ──────────────────────────────────────────────────────────────────
  rooms: [
    {
      id: 'room_lighthouse_base',
      buildingId: 'bld_harbor_lighthouse',
      label: 'Lighthouse Base',
      roomType: 'storage',
      size: [4, 3, 4],
      needsReview: true,
    },
    {
      id: 'room_lighthouse_top',
      buildingId: 'bld_harbor_lighthouse',
      label: 'Lighthouse Lamp Room',
      roomType: 'rooftop',
      size: [3, 2, 3],
      needsReview: true,
    },
    {
      id: 'room_shack_main',
      buildingId: 'bld_harbor_fishingshack',
      label: 'Main Room',
      roomType: 'generic',
      size: [5, 3, 4],
      needsReview: true,
    },
    {
      id: 'room_shack_storage',
      buildingId: 'bld_harbor_fishingshack',
      label: 'Storage Closet',
      roomType: 'storage',
      size: [2, 2, 2],
      needsReview: true,
    },
  ],

  // ── Decorations ────────────────────────────────────────────────────────────
  decorations: [
    {
      id: 'dec_harbor_buoys',
      zoneId: 'zone_mist_harbor_test',
      label: 'Buoy Cluster',
      position: [-5, 0, -20],
      propType: 'buoy',
      needsReview: true,
    },
    {
      id: 'dec_harbor_crates',
      zoneId: 'zone_mist_harbor_test',
      label: 'Stacked Crates',
      position: [5, 0, 2],
      propType: 'crate_stack',
      interactable: true,
      needsReview: true,
    },
    {
      id: 'dec_harbor_dock',
      zoneId: 'zone_mist_harbor_test',
      label: 'Wooden Dock',
      position: [0, 0, -20],
      propType: 'wooden_dock',
      interactable: false,
      explorationPointId: 'exp_dock_hidden_chest',
      needsReview: true,
    },
    {
      id: 'dec_harbor_lanterns',
      zoneId: 'zone_mist_harbor_test',
      label: 'Harbor Lanterns',
      position: [-8, 0, -10],
      propType: 'lantern_post',
      needsReview: true,
    },
    {
      id: 'dec_harbor_nets',
      zoneId: 'zone_mist_harbor_test',
      label: 'Fishing Nets',
      position: [-12, 0, 8],
      propType: 'fishing_net',
      needsReview: true,
    },
    {
      id: 'dec_harbor_anchor',
      zoneId: 'zone_mist_harbor_test',
      label: 'Old Anchor',
      position: [15, 0, -5],
      propType: 'anchor',
      interactable: true,
      needsReview: true,
    },
    {
      id: 'dec_harbor_fog_lamp',
      zoneId: 'zone_mist_harbor_test',
      label: 'Fog Lamp Post',
      position: [-15, 0, 0],
      propType: 'fog_lamp',
      needsReview: true,
    },
    {
      id: 'dec_harbor_wooden_pier',
      zoneId: 'zone_mist_harbor_test',
      label: 'Extended Pier',
      position: [0, 0, -15],
      propType: 'pier_section',
      interactable: false,
      needsReview: true,
    },
  ],

  // ── NPCs ───────────────────────────────────────────────────────────────────
  npcs: [
    {
      id: 'npc_harbor_keeper',
      zoneId: 'zone_mist_harbor_test',
      name: 'Harbor Keeper',
      role: 'caretaker',
      position: [5, 0, 5],
      dialogueHint: 'Speaks of strange lights at sea and a ship that never docked.',
      questId: 'quest_harbor_mystery',
      modelStatus: 'placeholder',
      needsReview: true,
      llmGenerated: true,
    },
    {
      id: 'npc_mystery_sailor',
      zoneId: 'zone_mist_harbor_test',
      name: 'Old Sailor',
      role: 'wanderer',
      position: [-5, 0, 3],
      dialogueHint: 'Mutters about a crab that walks on two legs and wears a schoolbag.',
      modelStatus: 'placeholder',
      needsReview: true,
      llmGenerated: true,
    },
  ],

  // ── Yokai Spawns ───────────────────────────────────────────────────────────
  // All LLM-created; all verificationStatus:'Speculative'
  yokaiSpawns: [
    {
      id: 'spawn_mist_fox',
      zoneId: 'zone_mist_harbor_test',
      yokaiNameHint: 'Kiri-Kitsune (Mist Fox)',
      isLLMCreated: true,
      verificationStatus: 'Speculative',
      spawnWeight: 0.5,
      position: [-8, 0, -5],
      triggerType: 'proximity',
      needsReview: true,
      llmGenerated: true,
    },
    {
      id: 'spawn_harbor_crab',
      zoneId: 'zone_mist_harbor_test',
      yokaiNameHint: 'Gakko-Gani (School Crab)',
      isLLMCreated: true,
      verificationStatus: 'Speculative',
      spawnWeight: 0.35,
      triggerType: 'time_of_day',
      requiredTimeOfDay: 'night',
      needsReview: true,
      llmGenerated: true,
    },
    {
      id: 'spawn_dock_ghost',
      zoneId: 'zone_mist_harbor_test',
      yokaiNameHint: 'Funayuurei-Ko (Child Ship Ghost)',
      isLLMCreated: true,
      verificationStatus: 'Speculative',
      spawnWeight: 0.2,
      position: [0, 0, -18],
      triggerType: 'exploration',
      needsReview: true,
      llmGenerated: true,
    },
  ],

  // ── Exploration Points ────────────────────────────────────────────────────
  explorationPoints: [
    {
      id: 'exp_dock_hidden_chest',
      zoneId: 'zone_mist_harbor_test',
      label: 'Hidden Chest Under Dock',
      position: [2, 0, -20],
      hint: 'Something glints beneath the weathered planks.',
      rewardType: 'item',
      needsReview: true,
    },
    {
      id: 'exp_lighthouse_top_view',
      zoneId: 'zone_mist_harbor_test',
      label: 'Lighthouse Panorama',
      position: [10, 12, 10],
      hint: 'From the top you can see a faint shape moving through the mist far at sea.',
      rewardType: 'codex_clue',
      needsReview: true,
    },
  ],

  // ── Random Events ─────────────────────────────────────────────────────────
  randomEventTriggers: [
    {
      id: 'event_mist_thickens',
      zoneId: 'zone_mist_harbor_test',
      title: 'The Mist Thickens',
      description: 'A sudden dense fog rolls in from the sea. Visibility drops sharply.',
      eventType: 'weather_shift',
      triggerKind: 'zoneEnter',
      probability: 0.3,
      needsReview: true,
    },
    {
      id: 'event_ghost_ship_sighting',
      zoneId: 'zone_mist_harbor_test',
      title: 'Ghost Ship on the Horizon',
      description: 'You catch a glimpse of a phantom vessel drifting silently through the fog.',
      eventType: 'narrative_beat',
      triggerKind: 'explorationPoint',
      probability: 0.1,
      onceOnly: true,
      needsReview: true,
    },
  ],

  // ── Quest Drafts ──────────────────────────────────────────────────────────
  questDrafts: [
    {
      id: 'quest_harbor_mystery',
      title: 'The Harbor Mystery',
      description: 'Strange lights have been spotted at sea. The Harbor Keeper seems to know more.',
      category: 'investigation',
      startingNPCId: 'npc_harbor_keeper',
      objectives: [
        {
          type: 'visitArea',
          description: 'Explore the Mist Harbor waterfront.',
        },
        {
          type: 'talkToNPC',
          description: 'Speak with the Harbor Keeper.',
          targetId: 'npc_harbor_keeper',
        },
        {
          type: 'inspectObject',
          description: 'Examine the old anchor near the lighthouse.',
          targetId: 'dec_harbor_anchor',
        },
      ],
      rewards: ['item_clue_fragment', 'item_harbor_charm'],
      needsReview: true,
    },
  ],

  // ── Boss Drafts ───────────────────────────────────────────────────────────
  bossDrafts: [],

  // ── Travel Gates ──────────────────────────────────────────────────────────
  // toZoneId references an existing world zone — validator will warn (expected)
  travelGates: [
    {
      id: 'gate_harbor_to_courtyard',
      fromZoneId: 'zone_mist_harbor_test',
      toZoneId: 'area_central_courtyard',
      position: [28, 0, 0],
      label: 'Path to Central Courtyard',
      unlockConditionHint: 'Always open — back to campus.',
      needsReview: true,
    },
  ],

  // ── Map Markers ───────────────────────────────────────────────────────────
  mapMarkers: [
    {
      id: 'marker_harbor_entrance',
      zoneId: 'zone_mist_harbor_test',
      label: 'Harbor Entrance',
      mapPosition: { x: 28, y: 0 },
      markerType: 'point_of_interest',
      needsReview: true,
    },
    {
      id: 'marker_npc_harbor_keeper',
      zoneId: 'zone_mist_harbor_test',
      label: 'Harbor Keeper',
      mapPosition: { x: 5, y: 5 },
      markerType: 'npc',
      linkedEntityId: 'npc_harbor_keeper',
      needsReview: true,
    },
  ],

  validationReport: null,
};
