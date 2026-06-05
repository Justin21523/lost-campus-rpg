import { AreaContentDef } from '../types/areaDef';

export const AREA_CONTENT_DEFS: AreaContentDef[] = [
  // ── Central Courtyard ────────────────────────────────────────────────────
  {
    areaId: 'area_central_courtyard',
    // floorColor omitted → uses the campus theme groundColor
    // groundSize omitted → effectively-infinite ground (no falling off the edge)
    buildings: [
      { position: [-22, 0, -22], footprint: [16, 14], height: 9, label: 'Classroom Building A' },
      { position: [22, 0, -22], footprint: [16, 14], height: 9, label: 'Old Library' },
      { position: [-22, 0, 22], footprint: [16, 14], height: 8, label: 'Cafeteria' },
      { position: [22, 0, 22], footprint: [14, 12], height: 7, label: 'Gymnasium' },
    ],
    npcs: [
      {
        npcId: 'npc_researcher_mina',
        position: [5, 1, 5],
        color: '#22c55e',
        questId: 'quest_unlock_old_library',
        entryNodeRules: [
          { nodeId: 'node_completed',  condition: { type: 'questCompleted',  targetId: 'quest_unlock_old_library' } },
          { nodeId: 'node_key_found',  condition: { type: 'hasItem',         targetId: 'item_rusty_key' } },
          { nodeId: 'node_no_key_yet', condition: { type: 'questInProgress', targetId: 'quest_unlock_old_library' } },
        ],
      },
      {
        npcId: 'npc_whisper',
        position: [-5, 1, 5],
        color: '#e2e8f0',
      },
    ],
    passersby: [
      {
        id: 'pass_court_student_a',
        color: '#60a5fa',
        waypoints: [[-12, 1, -6], [-12, 1, 6], [-6, 1, 10], [-6, 1, -2]],
        speed: 1.4,
      },
      {
        id: 'pass_court_student_b',
        color: '#a78bfa',
        waypoints: [[10, 1, -8], [10, 1, 2], [2, 1, 8], [2, 1, -4]],
        speed: 1.6,
        pauseDuration: 1.8,
      },
      {
        id: 'pass_court_student_c',
        color: '#86efac',
        waypoints: [[-8, 1, 8], [0, 1, 10], [8, 1, 6], [4, 1, -4], [-4, 1, -2]],
        speed: 1.2,
        pauseDuration: 2.0,
      },
    ],
    items: [
      {
        itemId: 'item_rusty_key',
        position: [-5, 0.5, -5],
        color: '#f97316',
        onPickupEffects: [
          { type: 'updateObjective', questId: 'quest_unlock_old_library', objectiveId: 'obj_find_rusty_key' },
        ],
        onPickupUnlockYokaiId: 'yokai_jibanyan_placeholder',
      },
    ],
    yokai: [
      { yokaiId: 'yokai_noko_placeholder',      name: 'Noko',      position: [8,  0.5, 3], color: '#a3e635' },
      { yokaiId: 'yokai_roughraff_placeholder', name: 'Roughraff', position: [-8, 0.5, 3], color: '#f87171' },
    ],
    doors: [
      {
        doorId: 'door_old_library',
        onUnlockEffects: [{ type: 'completeQuest', questId: 'quest_unlock_old_library' }],
        onUnlockUnlockYokaiId: 'yokai_komasan_placeholder',
      },
    ],
    encounters: [
      { enemyId: 'yokai_komasan_placeholder', position: [0, 1, 14], label: 'Hostile Campus Shade [E]' },
    ],
    gates: [
      // ── Enter the campus buildings (Phase 24 large interiors) ──
      { targetAreaId: 'area_classroom_b_floor_1', label: 'Enter Classroom Building A', position: [-22, 2, -12] },
      { targetAreaId: 'area_old_library_floor_1', label: 'Enter Old Library',          position: [22,  2, -12] },
      { targetAreaId: 'area_cafeteria',           label: 'Enter Cafeteria',            position: [-22, 2,  12] },
      // ── Walk out of school to other places ──
      { targetAreaId: 'area_school_entrance',      label: 'School Gate',          position: [30,  2,  0] },
      { targetAreaId: 'area_shrine_path',          label: 'Shrine Path',          position: [0,   2,  30] },
      { targetAreaId: 'area_shopping_street',      label: 'Shopping Street',      position: [-30, 2,  0] },
    ],
    roads: [
      { id: 'road_court_ns', position: [0, 0.05, 0], length: 60, width: 5, orientation: 'z', color: '#374151' },
      { id: 'road_court_ew', position: [0, 0.05, 0], length: 60, width: 5, orientation: 'x', color: '#374151' },
    ],
    decorations: [
      // central lanterns ringing the old fountain
      { id: 'deco_court_lantern_n', type: 'lantern', position: [0, 0.2, -4], color: '#fbbf24' },
      { id: 'deco_court_lantern_s', type: 'lantern', position: [0, 0.2,  4], color: '#fbbf24' },
      { id: 'deco_court_lantern_e', type: 'lantern', position: [4, 0.2,  0], color: '#fbbf24' },
      { id: 'deco_court_lantern_w', type: 'lantern', position: [-4, 0.2, 0], color: '#fbbf24' },
      // street lamps lining the main axes
      { id: 'deco_court_lamp_n1', type: 'street_lamp', position: [3,  0, -12], color: '#fde68a' },
      { id: 'deco_court_lamp_n2', type: 'street_lamp', position: [-3, 0, -12], color: '#fde68a' },
      { id: 'deco_court_lamp_s1', type: 'street_lamp', position: [3,  0,  12], color: '#fde68a' },
      { id: 'deco_court_lamp_s2', type: 'street_lamp', position: [-3, 0,  12], color: '#fde68a' },
      // benches flanking the centre
      { id: 'deco_court_bench_e', type: 'bench', position: [8,  0.2, 0], color: '#92400e', rotation: [0, Math.PI / 2, 0] as [number, number, number] },
      { id: 'deco_court_bench_w', type: 'bench', position: [-8, 0.2, 0], color: '#92400e', rotation: [0, Math.PI / 2, 0] as [number, number, number] },
      // trees framing the corners
      { id: 'deco_court_tree_nw', type: 'tree', position: [-13, 0, -13], color: '#15803d', scale: 1.3 },
      { id: 'deco_court_tree_ne', type: 'tree', position: [13,  0, -13], color: '#15803d', scale: 1.3 },
      { id: 'deco_court_tree_sw', type: 'tree', position: [-13, 0,  13], color: '#15803d', scale: 1.3 },
      { id: 'deco_court_tree_se', type: 'tree', position: [13,  0,  13], color: '#15803d', scale: 1.3 },
      // south entrance dressing
      { id: 'deco_court_notice',  type: 'notice_board', position: [4,  0, 18], color: '#3f6212', label: 'Campus Map' },
      { id: 'deco_court_plant_1', type: 'plant', position: [-4, 0, 18], color: '#4d7c0f' },
      { id: 'deco_court_plant_2', type: 'plant', position: [6,  0, -8], color: '#4d7c0f' },
      { id: 'deco_court_plant_3', type: 'plant', position: [-6, 0, -8], color: '#4d7c0f' },
      { id: 'deco_court_rock_1',  type: 'rock',  position: [10, 0, -6], color: '#78716c', rotation: [0, 0.4, 0] as [number, number, number] },
    ],
    restPoints: [
      { id: 'rest_courtyard_bench_east', position: [8, 0.3, 0], label: 'Rest on Bench', healPct: 1.0 },
      { id: 'rest_courtyard_bench_west', position: [-8, 0.3, 0], label: 'Rest on Bench', healPct: 1.0 },
    ],
    explorationPoints: [
      {
        id: 'explored_courtyard_fountain',
        label: 'Examine Old Fountain',
        position: [0, 1, 0],
        discoveryText: 'A cracked stone fountain. The water stopped flowing years ago. Something carved on the rim...',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_courtyard_fountain' }],
      },
    ],
    randomEvents: [
      {
        id: 'event_courtyard_shadow_whisper',
        position: [0, 1, 10],
        radius: 2.5,
        probability: 0.4,
        cooldownFlag: 'event_courtyard_shadow_whisper_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_courtyard_shadow_whisper_fired' },
        label: 'Shadow Whisper Zone',
      },
    ],
  },

  // ── Old Library Entrance ─────────────────────────────────────────────────
  {
    areaId: 'area_old_library_entrance',
    floorColor: '#4a3728',
    buildings: [
      { position: [-8, 2.5, -8], color: '#5c4a3a' },
      { position: [8,  2.5, -8], color: '#5c4a3a' },
    ],
    bossEncounters: [
      { bossEncounterId: 'boss_old_library_warden', position: [0, 1.2, -7] },
    ],
    explorationPoints: [
      {
        // Phase 38: investigating this clue lowers the Old Library Shadow's defense.
        id: 'explore_archive_dust_clue',
        label: 'Archive Dust Clue',
        position: [7, 1, -12],
        discoveryText: 'A thick layer of archive dust swirls unnaturally here — the shadow seems to recoil from it. You note how to use it against the boss.',
        condition: { type: 'questCompleted', targetId: 'quest_unlock_old_library' },
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explore_archive_dust_clue' }],
      },
    ],
    gates: [
      { targetAreaId: 'area_central_courtyard',  label: 'Central Courtyard',   position: [0,  2, 15] },
      { targetAreaId: 'area_old_library_floor_1', label: 'Library – Floor 1',  position: [10, 2, -18] },
    ],
  },

  // ── School Entrance ──────────────────────────────────────────────────────
  {
    areaId: 'area_school_entrance',
    floorColor: '#d1d5db',
    buildings: [
      { position: [-10, 2.5, -10], color: '#9ca3af' },
      { position: [10,  2.5, -10], color: '#9ca3af' },
      { position: [0,   2.5, -18], color: '#6b7280' },
    ],
    npcs: [
      { npcId: 'npc_gate_guard_haru', position: [-5, 1, 4], color: '#2563eb' },
      { npcId: 'npc_janitor_aki',     position: [5,  1, 4], color: '#f59e0b', questId: 'quest_storage_key_errand' },
    ],
    passersby: [
      {
        id: 'pass_ent_student_a',
        color: '#93c5fd',
        waypoints: [[-10, 1, 0], [-6, 1, 8], [0, 1, 12], [6, 1, 8], [10, 1, 0]],
        speed: 1.7,
        pauseDuration: 0.8,
      },
      {
        id: 'pass_ent_student_b',
        color: '#fca5a5',
        waypoints: [[3, 1, -6], [-3, 1, -10], [-8, 1, -4], [-3, 1, 2]],
        speed: 1.5,
      },
    ],
    items: [
      {
        itemId: 'item_lost_student_badge',
        position: [-9, 0.5, -2],
        color: '#60a5fa',
        onPickupEffects: [
          { type: 'updateObjective', questId: 'quest_school_badge_return', objectiveId: 'obj_find_lost_student_badge' },
        ],
      },
    ],
    yokai: [
      { yokaiId: 'yokai_gate_rattle_placeholder',   name: 'Gate Rattle',   position: [8,  0.5, -4], color: '#fb7185' },
      { yokaiId: 'yokai_chalk_dustling_placeholder', name: 'Chalk Dustling', position: [-8, 0.5, -6], color: '#f8fafc' },
    ],
    doors: [
      { doorId: 'door_school_storage' },
    ],
    gates: [
      { targetAreaId: 'area_central_courtyard',      label: 'Central Courtyard',   position: [-15, 2, 0] },
      { targetAreaId: 'area_school_rooftop',         label: 'Rooftop',             position: [0,   2, -18] },
      { targetAreaId: 'area_old_classroom_exterior', label: 'Old Classroom Block', position: [15,  2, 0] },
      { targetAreaId: 'area_main_gate',              label: 'Main Gate',           position: [0,   2, 22] },
      { targetAreaId: 'area_student_plaza',          label: 'Student Plaza',       position: [-22, 2, 0] },
    ],
    roads: [
      { id: 'road_ent_main', position: [0, 0.05, 5], length: 16, width: 5, orientation: 'z', color: '#4b5563' },
      { id: 'road_ent_side', position: [8, 0.05, 0], length: 12, width: 3, orientation: 'z', color: '#4b5563' },
    ],
    decorations: [
      { id: 'deco_ent_pillar_l', type: 'pillar', position: [-3, 1.5, 10], color: '#d1d5db' },
      { id: 'deco_ent_pillar_r', type: 'pillar', position: [3,  1.5, 10], color: '#d1d5db' },
      { id: 'deco_ent_sign',     type: 'sign',   position: [0,  1,   10], color: '#1e40af', label: 'Main Entrance' },
    ],
    explorationPoints: [
      {
        id: 'explored_entrance_notice_board',
        label: 'Read Notice Board',
        position: [-12, 1, -2],
        discoveryText: 'A school bulletin board. One notice is written in a language no one recognizes.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_entrance_notice_board' }],
      },
    ],
  },

  // ── Shrine Path ──────────────────────────────────────────────────────────
  {
    areaId: 'area_shrine_path',
    floorColor: '#1a2e1a',
    buildings: [
      { position: [-10, 2.5, -5], color: '#2d4a2d' },
      { position: [10,  2.5, -5], color: '#2d4a2d' },
    ],
    npcs: [
      { npcId: 'npc_shrine_caretaker_emi', position: [0, 1, 4], color: '#dc2626' },
    ],
    yokai: [
      { yokaiId: 'yokai_lantern_puff_placeholder', name: 'Lantern Puff', position: [-6, 0.5, 0], color: '#facc15' },
      {
        yokaiId: 'yokai_bell_leaf_placeholder',
        name: 'Bell Leaf',
        position: [6, 0.5, 0],
        color: '#86efac',
        onObserveEffects: [
          { type: 'updateObjective', questId: 'quest_shrine_offering_walk', objectiveId: 'obj_observe_bell_leaf' },
        ],
      },
    ],
    roads: [
      { id: 'road_shrine_path_main', position: [0, 0.05, 0], length: 30, width: 3.5, orientation: 'z', color: '#44403c' },
      { id: 'road_shrine_path_branch', position: [8, 0.05, 0], length: 12, width: 2.4, orientation: 'x', color: '#3f3f46' },
    ],
    decorations: [
      { id: 'deco_shrine_path_torii_small', type: 'torii', position: [0, 0, 10], color: '#991b1b', scale: 0.85 },
      { id: 'deco_shrine_path_lantern_l_1', type: 'lantern', position: [-3, 0, 7], color: '#fde68a' },
      { id: 'deco_shrine_path_lantern_r_1', type: 'lantern', position: [3, 0, 7], color: '#fde68a' },
      { id: 'deco_shrine_path_lantern_l_2', type: 'lantern', position: [-3, 0, -2], color: '#fde68a' },
      { id: 'deco_shrine_path_lantern_r_2', type: 'lantern', position: [3, 0, -2], color: '#fde68a' },
      { id: 'deco_shrine_path_tree_l_1', type: 'tree', position: [-12, 0, 8], color: '#14532d', scale: 1.25 },
      { id: 'deco_shrine_path_tree_r_1', type: 'tree', position: [12, 0, 8], color: '#166534', scale: 1.2 },
      { id: 'deco_shrine_path_tree_l_2', type: 'tree', position: [-13, 0, -4], color: '#14532d', scale: 1.35 },
      { id: 'deco_shrine_path_tree_r_2', type: 'tree', position: [13, 0, -4], color: '#166534', scale: 1.3 },
      { id: 'deco_shrine_path_marker', type: 'trail_marker', position: [7, 0, 1], color: '#7f1d1d', label: 'Grounds' },
      { id: 'deco_shrine_path_grass_1', type: 'grass_patch', position: [-6, 0, 4], color: '#4d7c0f', scale: 1.2 },
      { id: 'deco_shrine_path_grass_2', type: 'grass_patch', position: [6, 0, -5], color: '#3f6212', scale: 1.1 },
    ],
    gates: [
      { targetAreaId: 'area_central_courtyard', label: 'Central Courtyard', position: [0,   2, -15] },
      { targetAreaId: 'area_forest_edge',       label: 'Forest Edge',       position: [0,   2,  15] },
      { targetAreaId: 'area_shrine_storage',    label: 'Shrine Storage',    position: [-22, 2,   0] },
      { targetAreaId: 'area_shrine_grounds',    label: 'Shrine Grounds',    position: [22,  2,   0] },
    ],
  },

  // ── Shopping Street ──────────────────────────────────────────────────────
  {
    areaId: 'area_shopping_street',
    floorColor: '#2d1f3d',
    buildings: [
      { position: [-8, 2.5, -8], color: '#4c3575' },
      { position: [8,  2.5, -8], color: '#4c3575' },
      { position: [-8, 2.5,  8], color: '#4c3575' },
    ],
    npcs: [
      { npcId: 'npc_vendor_sora', position: [4, 1, 4], color: '#ec4899', questId: 'quest_shopping_snack_run' },
    ],
    items: [
      { itemId: 'item_bean_bun', position: [-3, 0.5, 5], color: '#f97316' },
    ],
    yokai: [
      { yokaiId: 'yokai_lunchbox_wisp_placeholder', name: 'Lunchbox Wisp', position: [8, 0.5, 3], color: '#fb923c' },
    ],
    encounters: [
      { enemyId: 'yokai_roughraff_placeholder',      position: [0,  1, 8],  label: 'Hostile Alley Glitch [E]' },
      { enemyId: 'yokai_receipt_sprite_placeholder', position: [-5, 1, -4], label: 'Hostile Receipt Sprite [E]' },
    ],
    gates: [
      { targetAreaId: 'area_central_courtyard', label: 'Central Courtyard', position: [15,  2, 0] },
      { targetAreaId: 'area_forest_edge',       label: 'Forest Edge',       position: [-15, 2, 0] },
      { targetAreaId: 'area_back_alley',        label: 'Back Alley',        position: [0,   2, -22] },
      { targetAreaId: 'area_cafeteria',         label: 'Campus Cafeteria',  position: [0,   2, 22] },
    ],
    passersby: [
      {
        id: 'pass_shop_shopper_a',
        color: '#f9a8d4',
        waypoints: [[-6, 1, -5], [-6, 1, 5], [0, 1, 8], [6, 1, 4]],
        speed: 1.8,
        pauseDuration: 1.5,
      },
      {
        id: 'pass_shop_shopper_b',
        color: '#c4b5fd',
        waypoints: [[8, 1, -5], [4, 1, 0], [-2, 1, 4], [-8, 1, 2]],
        speed: 1.6,
      },
      {
        id: 'pass_shop_shopper_c',
        color: '#fde68a',
        waypoints: [[0, 1, -4], [-4, 1, -8], [-10, 1, -4], [-6, 1, 2]],
        speed: 1.3,
        pauseDuration: 2.2,
      },
    ],
    randomEvents: [
      {
        id: 'event_shop_food_ghost',
        position: [-3, 1, 5],
        radius: 2,
        probability: 0.35,
        cooldownFlag: 'event_shop_food_ghost_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_shop_food_ghost_fired' },
        label: 'Food Ghost Zone',
      },
    ],
  },

  // ── Forest Edge ──────────────────────────────────────────────────────────
  {
    areaId: 'area_forest_edge',
    floorColor: '#12301d',
    buildings: [
      { position: [-10, 2.5, -6], color: '#14532d' },
      { position: [10,  2.5, -6], color: '#166534' },
      { position: [0,   2.5,  12], color: '#365314' },
    ],
    npcs: [
      { npcId: 'npc_forest_ranger_ren', position: [0, 1, 4], color: '#16a34a', questId: 'quest_forest_edge_survey' },
    ],
    items: [
      { itemId: 'item_herbal_tea', position: [6, 0.5, 5], color: '#84cc16' },
    ],
    yokai: [
      {
        yokaiId: 'yokai_root_murmur_placeholder',
        name: 'Root Murmur',
        position: [-6, 0.5, 1],
        color: '#a3e635',
        onObserveEffects: [
          { type: 'updateObjective', questId: 'quest_forest_edge_survey', objectiveId: 'obj_observe_root_murmur' },
        ],
      },
    ],
    doors: [
      { doorId: 'door_forest_service_gate' },
    ],
    encounters: [
      { enemyId: 'yokai_shadow_moth_placeholder', position: [7, 1, -3], label: 'Hostile Shadow Moth [E]' },
    ],
    bossEncounters: [
      { bossEncounterId: 'boss_forest_stump_sentinel', position: [0, 1.2, -8] },
    ],
    roads: [
      { id: 'road_forest_edge_main', position: [0, 0.05, 1], length: 30, width: 4, orientation: 'z', color: '#334026' },
      { id: 'road_forest_edge_cross', position: [0, 0.05, 0], length: 24, width: 2.8, orientation: 'x', color: '#2f3a24' },
    ],
    decorations: [
      { id: 'deco_forest_edge_tree_l_1', type: 'tree', position: [-14, 0, 10], color: '#14532d', scale: 1.45 },
      { id: 'deco_forest_edge_tree_l_2', type: 'tree', position: [-15, 0, 0], color: '#166534', scale: 1.5 },
      { id: 'deco_forest_edge_tree_l_3', type: 'tree', position: [-14, 0, -10], color: '#14532d', scale: 1.4 },
      { id: 'deco_forest_edge_tree_r_1', type: 'tree', position: [14, 0, 10], color: '#166534', scale: 1.45 },
      { id: 'deco_forest_edge_tree_r_2', type: 'tree', position: [15, 0, 0], color: '#14532d', scale: 1.5 },
      { id: 'deco_forest_edge_tree_r_3', type: 'tree', position: [14, 0, -10], color: '#166534', scale: 1.4 },
      { id: 'deco_forest_edge_stump_1', type: 'stump', position: [-8, 0, -7], color: '#78350f', scale: 1.1 },
      { id: 'deco_forest_edge_stump_2', type: 'stump', position: [9, 0, 6], color: '#92400e', scale: 0.9 },
      { id: 'deco_forest_edge_marker', type: 'trail_marker', position: [2, 0, -13], color: '#365314', label: 'Deep Trail' },
      { id: 'deco_forest_edge_bush_1', type: 'bush', position: [-5, 0.4, 8], color: '#15803d', scale: 1.3 },
      { id: 'deco_forest_edge_bush_2', type: 'bush', position: [5, 0.4, -8], color: '#166534', scale: 1.25 },
      { id: 'deco_forest_edge_grass_1', type: 'grass_patch', position: [-2, 0, 9], color: '#4d7c0f', scale: 1.3 },
      { id: 'deco_forest_edge_grass_2', type: 'grass_patch', position: [3, 0, -11], color: '#3f6212', scale: 1.2 },
    ],
    gates: [
      { targetAreaId: 'area_shopping_street', label: 'Shopping Street', position: [15,  2, 0] },
      { targetAreaId: 'area_shrine_path',     label: 'Shrine Path',     position: [-15, 2, 0] },
      { targetAreaId: 'area_deep_forest_trail', label: 'Deep Forest Trail', position: [0, 2, -18] },
    ],
    explorationPoints: [
      {
        id: 'explored_forest_tree_hollow',
        label: 'Examine Tree Hollow',
        position: [-10, 1, 5],
        discoveryText: 'A large hollow in the base of an ancient tree. Worn smooth, as if something lived here.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_forest_tree_hollow' }],
      },
    ],
  },

  // ── School Rooftop ───────────────────────────────────────────────────────
  // Validation area: proves the pipeline — added entirely through data, zero new component code.
  {
    areaId: 'area_school_rooftop',
    floorColor: '#374151',
    buildings: [
      { position: [-8, 2.5, -8], color: '#4b5563' },
      { position: [8,  2.5, -8], color: '#4b5563' },
    ],
    npcs: [
      { npcId: 'npc_student_lookout', position: [3, 1, 3], color: '#6366f1' },
    ],
    yokai: [
      { yokaiId: 'yokai_lantern_puff_placeholder', name: 'Lantern Puff', position: [-4, 0.5, 2], color: '#facc15' },
    ],
    encounters: [
      { enemyId: 'yokai_komasan_placeholder', position: [0, 1, -8], label: 'Rooftop Shade [E]' },
    ],
    gates: [
      { targetAreaId: 'area_school_entrance', label: 'School Entrance', position: [0, 2, 15] },
    ],
  },

  // ── Back Alley ───────────────────────────────────────────────────────────
  // Validation area: proves the pipeline — added entirely through data, zero new component code.
  {
    areaId: 'area_back_alley',
    floorColor: '#1c1917',
    buildings: [
      { position: [-8, 2.5, -6], color: '#292524' },
      { position: [8,  2.5, -6], color: '#292524' },
    ],
    items: [
      { itemId: 'item_rice_cracker_pack', position: [0, 0.5, 0], color: '#f59e0b' },
    ],
    yokai: [
      { yokaiId: 'yokai_lunchbox_wisp_placeholder', name: 'Lunchbox Wisp', position: [5, 0.5, -3], color: '#fb923c' },
    ],
    encounters: [
      { enemyId: 'yokai_shadow_moth_placeholder', position: [-4, 1, -5], label: 'Alley Moth [E]' },
    ],
    gates: [
      { targetAreaId: 'area_shopping_street', label: 'Shopping Street', position: [0, 2, 15] },
    ],
  },

  // ── Old Classroom Block – Exterior ───────────────────────────────────────
  {
    areaId: 'area_old_classroom_exterior',
    floorColor: '#a8a29e',
    buildings: [
      { position: [0, 3.5, -12], color: '#78716c' },
    ],
    roads: [
      { id: 'road_cls_ext_main', position: [0,  0.05, 0],  length: 18, width: 4, orientation: 'z', color: '#292524' },
      { id: 'road_cls_ext_side', position: [-5, 0.05, -4], length: 8,  width: 3, orientation: 'x', color: '#292524' },
    ],
    decorations: [
      { id: 'deco_cls_ext_bush_1',  type: 'bush',  position: [-4, 0.4, -4], color: '#16a34a' },
      { id: 'deco_cls_ext_bush_2',  type: 'bush',  position: [4,  0.4, -4], color: '#15803d' },
      { id: 'deco_cls_ext_bench_1', type: 'bench', position: [0,  0.2,  4], color: '#92400e' },
    ],
    yokai: [
      { yokaiId: 'yokai_chalk_dustling_placeholder', name: 'Chalk Dustling', position: [-3, 0.5, 0], color: '#f8fafc' },
      { yokaiId: 'yokai_gate_rattle_placeholder',   name: 'Gate Rattle',    position: [3,  0.5, 2], color: '#fb7185' },
    ],
    gates: [
      { targetAreaId: 'area_school_entrance',       label: 'School Entrance',         position: [0, 2, 14] },
      { targetAreaId: 'area_old_classroom_floor_1', label: 'Enter Building (Floor 1)', position: [0, 2, -18] },
    ],
  },

  // ── Old Classroom Block – Floor 1 ────────────────────────────────────────
  {
    areaId: 'area_old_classroom_floor_1',
    floorColor: '#e7e5e4',
    rooms: [
      { id: 'room_f1_corridor',  label: 'Long Corridor',     position: [0,  1.5,  0], size: [3, 4, 30], color: '#cbd5e1' },
      { id: 'room_reception',    label: 'Reception Lobby',   position: [-10, 1.5, -10], size: [12, 3, 8], color: '#bfdbfe' },
      { id: 'room_classroom_1a', label: 'Classroom 1A',      position: [10,  1.5, -12], size: [12, 3, 10], color: '#d1fae5' },
      { id: 'room_classroom_1b', label: 'Classroom 1B',      position: [10,  1.5,  0], size: [12, 3, 10], color: '#d1fae5' },
      { id: 'room_classroom_1c', label: 'Storage Room 1C',   position: [-10, 1.5,  12], size: [8, 3, 6], color: '#f1f5f9' },
      { id: 'room_staff_lounge', label: 'Staff Lounge',      position: [-10, 1.5,  0], size: [10, 3, 8], color: '#fee2e2' },
    ],
    npcs: [
      { npcId: 'npc_teacher_kato', position: [-8, 1, -8], color: '#6366f1' },
    ],
    decorations: [
      { id: 'deco_f1_pillar_1',  type: 'pillar',   position: [0, 2, -10], color: '#94a3b8' },
      { id: 'deco_f1_pillar_2',  type: 'pillar',   position: [0, 2, 10], color: '#94a3b8' },
      { id: 'deco_f1_crate_1',   type: 'crate',    position: [-12, 0.4, 12], color: '#a16207' },
      { id: 'deco_f1_crate_2',   type: 'crate',    position: [-11, 0.4, 14], color: '#a16207' },
      { id: 'deco_f1_sign_rec',  type: 'sign',     position: [-8, 1.2, -6], color: '#1e40af', label: 'Reception' },
      { id: 'deco_f1_locker_1',  type: 'locker',   position: [-2, 0, -5], color: '#94a3b8' },
      { id: 'deco_f1_locker_2',  type: 'locker',   position: [-2, 0, -3], color: '#94a3b8' },
      { id: 'deco_f1_locker_3',  type: 'locker',   position: [-2, 0, -1], color: '#94a3b8' },
      { id: 'deco_f1_locker_4',  type: 'locker',   position: [2, 0, 5], color: '#94a3b8' },
      { id: 'deco_f1_locker_5',  type: 'locker',   position: [2, 0, 7], color: '#94a3b8' },
      { id: 'deco_f1_desk_1',    type: 'desk',     position: [12, 0, -14], color: '#92400e' },
      { id: 'deco_f1_chair_1',   type: 'chair',    position: [12, 0, -12], color: '#92400e' },
      { id: 'deco_f1_desk_2',    type: 'desk',     position: [8, 0, -14], color: '#92400e' },
      { id: 'deco_f1_desk_3',    type: 'desk',     position: [12, 0, -2], color: '#92400e' },
      { id: 'deco_f1_vending_1', type: 'vending_machine', position: [-4, 0, 10], color: '#ef4444' },
    ],
    explorationPoints: [
      {
        id: 'explored_floor1_bulletin_board',
        label: 'Examine Bulletin Board',
        position: [-14, 1, -8],
        discoveryText: 'An old bulletin board with faded class schedules and student notices. The dates are from years ago.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_floor1_bulletin_board' }],
      },
      {
        id: 'explored_floor1_chalkboard',
        label: 'Inspect Dusty Chalkboard',
        position: [14, 1.2, -12],
        discoveryText: 'Calculus equations are still visible under a thick layer of dust. One corner has a doodle of a cat-like spirit.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_floor1_chalkboard' },
          { type: 'addItem', itemId: 'item_old_chalk' },
        ],
      },
      {
        id: 'explored_floor1_trash_bin',
        label: 'Search Overturned Trash Bin',
        position: [-13, 0.5, 13],
        discoveryText: 'Among crumpled papers, you find a small, half-eaten chocolate bar that still glows with a faint spiritual energy.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_floor1_trash_bin' },
          { type: 'addItem', itemId: 'item_spirit_chocolate' },
        ],
      },
      {
        id: 'explored_floor1_staff_drawer',
        label: 'Open Teacher\'s Drawer',
        position: [-12, 1, 0],
        discoveryText: 'The drawer is jammed. After a firm tug, it slides open to reveal a set of master keys for the storage cabinets.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_floor1_staff_drawer' },
          { type: 'addItem', itemId: 'item_storage_key' },
        ],
      },
    ],
    gates: [
      { targetAreaId: 'area_old_classroom_exterior', label: 'Exit Building',        position: [0,  2, 18] },
      { targetAreaId: 'area_old_classroom_floor_2',  label: 'Staircase (Floor 2)', position: [14, 2, 8] },
    ],
  },

  // ── Old Classroom Block – Floor 2 ────────────────────────────────────────
  {
    areaId: 'area_old_classroom_floor_2',
    floorColor: '#d6d3d1',
    rooms: [
      { id: 'room_f2_hallway',   label: 'Upper Hallway',     position: [0,  1.5,  0], size: [3, 4, 28], color: '#cbd5e1' },
      { id: 'room_classroom_2a', label: 'Classroom 2A',      position: [10,  1.5, -10], size: [12, 3, 10], color: '#fef9c3' },
      { id: 'room_classroom_2b', label: 'Classroom 2B',      position: [10,  1.5,  2], size: [12, 3, 10], color: '#fef9c3' },
      { id: 'room_art_room',     label: 'Fine Arts Studio',  position: [-10, 1.5, -8], size: [14, 3, 12], color: '#fce7f3' },
      { id: 'room_science_lab',  label: 'Abandoned Lab',     position: [-10, 1.5,  8], size: [12, 3, 14], color: '#dcfce7' },
    ],
    yokai: [
      { yokaiId: 'yokai_lantern_puff_placeholder', name: 'Lantern Puff', position: [8, 0.5, -10], color: '#facc15' },
    ],
    decorations: [
      { id: 'deco_f2_bench_1',   type: 'bench',   position: [-2, 0.2,  10], color: '#6b7280' },
      { id: 'deco_f2_lantern_1', type: 'lantern', position: [-6, 0,    -8], color: '#fde68a' },
      { id: 'deco_f2_lantern_2', type: 'lantern', position: [-14, 0,   -8], color: '#fde68a' },
      { id: 'deco_f2_pillar_1',  type: 'pillar',  position: [0, 2, -12], color: '#94a3b8' },
      { id: 'deco_f2_pillar_2',  type: 'pillar',  position: [0, 2, 12], color: '#94a3b8' },
      { id: 'deco_f2_locker_1',  type: 'locker',  position: [-1.8, 0, -6], color: '#94a3b8' },
      { id: 'deco_f2_locker_2',  type: 'locker',  position: [-1.8, 0, -4], color: '#94a3b8' },
      { id: 'deco_f2_desk_1',    type: 'desk',    position: [-10, 0, 10], color: '#78350f', label: 'Lab Station' },
    ],
    explorationPoints: [
      {
        id: 'explored_floor2_art_supplies',
        label: 'Examine Art Supplies',
        position: [-10, 1, -10],
        discoveryText: 'Strange yokai-shaped brushes and paint bottles arranged on a dusty desk. Something about them feels deliberate.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_floor2_art_supplies' }],
      },
      {
        id: 'explored_floor2_flask',
        label: 'Inspect Cracked Flask',
        position: [-12, 1.1, 10],
        discoveryText: 'A flask labeled "Experimental Ecto-Refiner". A small amount of glowing purple liquid remains at the bottom.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_floor2_flask' },
          { type: 'addItem', itemId: 'item_spirit_essence' },
        ],
      },
      {
        id: 'explored_floor2_window',
        label: 'Look Out Window',
        position: [15, 1.5, 0],
        discoveryText: 'From here you can see the rooftop. A dark figure is standing near the railing, but vanishes when you blink.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_floor2_window' },
        ],
      },
    ],
    randomEvents: [
      {
        id: 'event_f2_ghost_chalk',
        position: [10, 1, -10],
        radius: 6,
        probability: 0.6,
        cooldownFlag: 'event_f2_ghost_chalk_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_f2_ghost_chalk_fired' },
        label: 'Ghost Chalk Event',
      },
    ],
    gates: [
      { targetAreaId: 'area_old_classroom_floor_1', label: 'Staircase (Floor 1)', position: [14, 2, 12] },
    ],
  },

  // ════════════════════════════════════════════════════════════════════════════
  // Phase 16 – Campus World Expansion Pack v1
  // ════════════════════════════════════════════════════════════════════════════

  // ── Main Gate ────────────────────────────────────────────────────────────
  {
    areaId: 'area_main_gate',
    floorColor: '#a09080',
    buildings: [
      { position: [-9, 2, 0], color: '#6b5c50' },
      { position: [9,  2, 0], color: '#6b5c50' },
    ],
    roads: [
      { id: 'road_gate_main', position: [0, 0.05, 0], length: 28, width: 8, orientation: 'z', color: '#374151' },
    ],
    decorations: [
      { id: 'deco_gate_lamp_l', type: 'street_lamp', position: [-5, 0, 6],  color: '#fde68a' },
      { id: 'deco_gate_lamp_r', type: 'street_lamp', position: [5,  0, 6],  color: '#fde68a' },
      { id: 'deco_gate_sign',   type: 'sign',        position: [0,  1, 10], color: '#1e40af', label: 'Campus Main Gate' },
    ],
    npcs: [
      { npcId: 'npc_student_hana', position: [-3, 1, 0], color: '#fb7185' },
      { npcId: 'npc_student_rio',  position: [3,  1, 0], color: '#60a5fa' },
    ],
    explorationPoints: [
      {
        id: 'explored_main_gate_directory',
        label: 'Read Campus Directory',
        position: [8, 1, 2],
        discoveryText: 'A large campus map and directory. Some entries have been scratched out.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_main_gate_directory' }],
      },
    ],
    gates: [
      { targetAreaId: 'area_school_entrance', label: 'School Entrance', position: [0, 2, -15] },
      { targetAreaId: 'area_student_plaza',   label: 'Student Plaza',   position: [0, 2,  15] },
    ],
  },

  // ── Student Plaza ─────────────────────────────────────────────────────────
  {
    areaId: 'area_student_plaza',
    floorColor: '#8a9ab0',
    buildings: [
      { position: [-10, 2.5, -10], color: '#475569' },
      { position: [10,  2.5, -10], color: '#475569' },
      { position: [0,   2.5, -18], color: '#334155' },
    ],
    roads: [
      { id: 'road_plaza_ns', position: [0, 0.05,  0], length: 24, width: 5, orientation: 'z', color: '#374151' },
      { id: 'road_plaza_ew', position: [0, 0.05,  0], length: 24, width: 5, orientation: 'x', color: '#374151' },
    ],
    decorations: [
      { id: 'deco_plaza_bench_1',   type: 'bench',        position: [5,   0.2,  3],  color: '#92400e' },
      { id: 'deco_plaza_bench_2',   type: 'bench',        position: [-5,  0.2,  3],  color: '#92400e' },
      { id: 'deco_plaza_bench_3',   type: 'bench',        position: [0,   0.2, -5],  color: '#92400e' },
      { id: 'deco_plaza_tree_1',    type: 'tree',         position: [10,  0,    5],  color: '#15803d' },
      { id: 'deco_plaza_tree_2',    type: 'tree',         position: [-10, 0,    5],  color: '#166534' },
      { id: 'deco_plaza_vending',   type: 'vending_machine', position: [8, 0, 8],    color: '#ef4444', scale: 0.8 },
      { id: 'deco_plaza_noticeboard',type: 'sign',        position: [-7,  1,    8],  color: '#1e40af', label: 'Student Notices' },
      { id: 'deco_plaza_lamp',      type: 'street_lamp',  position: [8,   0,   -4],  color: '#fde68a' },
      { id: 'deco_plaza_statue',    type: 'pillar',       position: [0, 2, 0],      color: '#475569', label: 'Founder Statue' },
    ],
    npcs: [
      { npcId: 'npc_student_rio', position: [3, 1, 2], color: '#60a5fa' },
    ],
    yokai: [
      { yokaiId: 'yokai_noko_placeholder', name: 'Noko', position: [-5, 0.5, -3], color: '#a3e635' },
    ],
    explorationPoints: [
      {
        id: 'explored_plaza_notice_board',
        label: 'Read Notice Board',
        position: [-7, 1, 8],
        discoveryText: 'A crowded notice board. One slip reads: "Has anyone seen the student from Room 3-F? Last seen near the library." It is undated.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_plaza_notice_board' }],
      },
      {
        id: 'explored_plaza_statue',
        label: 'Examine Founder Statue',
        position: [0, 1, 0],
        discoveryText: 'The statue\'s eyes seem to follow you. A plaque at the base has been polished recently, except for a single character in the Founder\'s name.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_plaza_statue' }],
      },
      {
        id: 'explored_plaza_vending_hidden',
        label: 'Search Behind Vending Machine',
        position: [8, 1, 8.5],
        discoveryText: 'Tucked into a gap between the machine and the wall is a small, glowing sticker of a spirit face.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_plaza_vending_hidden' },
          { type: 'addItem', itemId: 'item_glowing_sticker' },
        ],
      },
    ],
    randomEvents: [
      {
        id: 'event_plaza_wind_gust',
        position: [0, 1, 0],
        radius: 3,
        probability: 0.3,
        cooldownFlag: 'event_plaza_wind_gust_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_plaza_wind_gust_fired' },
        label: 'Plaza Wind Zone',
      },
    ],
    gates: [
      { targetAreaId: 'area_school_entrance',       label: 'School Entrance',   position: [0,   2, 15] },
      { targetAreaId: 'area_main_gate',             label: 'Main Gate',         position: [0,   2, 22] },
      { targetAreaId: 'area_classroom_b_exterior',  label: 'Classroom B',       position: [22,  2, 0] },
      { targetAreaId: 'area_club_building_exterior',label: 'Club Building',     position: [-22, 2, 0] },
      { targetAreaId: 'area_sports_field',          label: 'Sports Field',      position: [0,   2, -22] },
      { targetAreaId: 'area_campus_garden',         label: 'Campus Garden',     position: [-15, 2, -15] },
    ],
  },

  // ── Classroom Building B – Exterior ──────────────────────────────────────
  {
    areaId: 'area_classroom_b_exterior',
    floorColor: '#a8a29e',
    buildings: [
      { position: [0, 4, -12], color: '#5c7a8c' },
    ],
    roads: [
      { id: 'road_cls_b_main', position: [0, 0.05, 0],  length: 18, width: 4, orientation: 'z', color: '#292524' },
      { id: 'road_cls_b_side', position: [6, 0.05, -4], length: 6,  width: 3, orientation: 'x', color: '#292524' },
    ],
    decorations: [
      { id: 'deco_cls_b_bush_1', type: 'bush',  position: [-4, 0.4, -4], color: '#16a34a' },
      { id: 'deco_cls_b_bush_2', type: 'bush',  position: [4,  0.4, -4], color: '#15803d' },
      { id: 'deco_cls_b_bench',  type: 'bench', position: [0,  0.2,  4], color: '#92400e' },
      { id: 'deco_cls_b_sign',   type: 'sign',  position: [0,  1,    9], color: '#1e40af', label: 'Building B' },
    ],
    yokai: [
      { yokaiId: 'yokai_chalk_dustling_placeholder', name: 'Chalk Dustling', position: [-4, 0.5, 2], color: '#f8fafc' },
    ],
    gates: [
      { targetAreaId: 'area_student_plaza',       label: 'Student Plaza',   position: [0, 2, 14] },
      { targetAreaId: 'area_classroom_b_floor_1', label: 'Enter Building',  position: [0, 2, -18] },
    ],
  },

  // ── Classroom Building B – Floor 1 ───────────────────────────────────────
  {
    areaId: 'area_classroom_b_floor_1',
    floorColor: '#e7e5e4',
    rooms: [
      { id: 'room_b_f1_corridor', label: 'Main Hallway',    position: [0,  1.5,  0], size: [4, 4, 30], color: '#cbd5e1' },
      { id: 'room_b_lecture_hall', label: 'Grand Lecture Hall', position: [12, 1.5, -8], size: [16, 4, 12], color: '#dbeafe' },
      { id: 'room_b_science_lab',  label: 'Advanced Lab',    position: [-10, 1.5, -10], size: [12, 3, 10], color: '#dcfce7' },
      { id: 'room_b_staff_room',   label: 'Faculty Office',  position: [-10, 1.5,  2], size: [10, 3, 8], color: '#fef9c3' },
      { id: 'room_b_f1_storage',   label: 'Equipment Room',  position: [8,  1.5,  12], size: [8, 3, 8], color: '#f1f5f9' },
    ],
    npcs: [
      { npcId: 'npc_student_hana', position: [-8, 1, 4], color: '#fb7185' },
    ],
    decorations: [
      { id: 'deco_b_f1_pillar_1', type: 'pillar',   position: [0, 2, -10], color: '#94a3b8' },
      { id: 'deco_b_f1_pillar_2', type: 'pillar',   position: [0, 2, 10], color: '#94a3b8' },
      { id: 'deco_b_f1_desk_1',  type: 'desk',   position: [14, 0, -10], color: '#78350f' },
      { id: 'deco_b_f1_desk_2',  type: 'desk',   position: [14, 0, -6], color: '#78350f' },
      { id: 'deco_b_f1_desk_3',  type: 'desk',   position: [10, 0, -10], color: '#78350f' },
      { id: 'deco_b_f1_locker_1',type: 'locker', position: [-1.8, 0, -4], color: '#9ca3af' },
      { id: 'deco_b_f1_locker_2',type: 'locker', position: [-1.8, 0, -2], color: '#9ca3af' },
      { id: 'deco_b_f1_vending', type: 'vending_machine', position: [2.2, 0, 8], color: '#ef4444' },
    ],
    explorationPoints: [
      {
        id: 'explored_cls_b_f1_desk',
        label: 'Search Old Desk',
        position: [15, 1, -8],
        discoveryText: 'A dusty desk in the back of the lecture hall. Something scrawled on the underside: "It watches from the third floor."',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_cls_b_f1_desk' }],
      },
      {
        id: 'explored_cls_b_f1_lab',
        label: 'Inspect Lab Shelf',
        position: [-14, 1.2, -12],
        discoveryText: 'A shelf of chemical reagents. Most are empty, but one small vial contains a swirl of iridescent mist.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_cls_b_f1_lab' },
          { type: 'addItem', itemId: 'item_spirit_essence' },
        ],
      },
      {
        id: 'explored_cls_b_f1_storage',
        label: 'Check Equipment Box',
        position: [10, 0.5, 14],
        discoveryText: 'A box of old PE equipment. Tucked inside a deflated soccer ball is a small, silver whistle.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_cls_b_f1_storage' },
          { type: 'addItem', itemId: 'item_lucky_coin' },
        ],
      },
    ],
    gates: [
      { targetAreaId: 'area_central_courtyard',     label: 'Exit to Campus',   position: [4,  2, 27] },
      { targetAreaId: 'area_classroom_b_exterior', label: 'Exit Building',    position: [0,  2, 22] },
      { targetAreaId: 'area_classroom_b_floor_2',  label: 'Staircase – F2',   position: [18, 2, 0] },
    ],
  },

  // ── Classroom Building B – Floor 2 ───────────────────────────────────────
  {
    areaId: 'area_classroom_b_floor_2',
    floorColor: '#d6d3d1',
    rooms: [
      { id: 'room_b_f2_hallway',   label: 'Upper Corridor',    position: [0,  1.5,  0], size: [4, 4, 30], color: '#cbd5e1' },
      { id: 'room_b_homeroom_2a',  label: 'Homeroom 2A',       position: [12, 1.5, -10], size: [12, 3, 10], color: '#e0e7ff' },
      { id: 'room_b_homeroom_2b',  label: 'Homeroom 2B',       position: [12, 1.5,  2], size: [12, 3, 10], color: '#e0e7ff' },
      { id: 'room_b_computer_lab', label: 'Advanced IT Lab',   position: [-10, 1.5, -6], size: [14, 3, 12], color: '#f0fdf4' },
      { id: 'room_b_f2_storage',   label: 'Records Archive',   position: [-10, 1.5,  10], size: [8, 3, 8], color: '#f1f5f9' },
    ],
    yokai: [
      { yokaiId: 'yokai_gate_rattle_placeholder', name: 'Gate Rattle', position: [5, 0.5, 3], color: '#fb7185' },
    ],
    encounters: [
      { enemyId: 'yokai_roughraff_placeholder', position: [0, 1, -8], label: 'Corridor Glitch [E]' },
    ],
    decorations: [
      { id: 'deco_b_f2_pillar_1',    type: 'pillar',         position: [0, 2, -10], color: '#94a3b8' },
      { id: 'deco_b_f2_pillar_2',    type: 'pillar',         position: [0, 2, 10], color: '#94a3b8' },
      { id: 'deco_b_f2_desk_1',      type: 'desk',           position: [14, 0, -12], color: '#78350f' },
      { id: 'deco_b_f2_desk_2',      type: 'desk',           position: [10, 0, -12], color: '#78350f' },
      { id: 'deco_b_f2_desk_3',      type: 'desk',           position: [-12, 0, -6], color: '#334155', label: 'Workstation' },
      { id: 'deco_b_f2_locker_1',    type: 'locker',         position: [-1.8, 0, -4], color: '#9ca3af' },
      { id: 'deco_b_f2_vending',     type: 'vending_machine',position: [2.2, 0, 8], color: '#3b82f6' },
    ],
    explorationPoints: [
      {
        id: 'explored_cls_b_f2_pc',
        label: 'Check Terminal 04',
        position: [-10, 1, -6],
        discoveryText: 'A computer terminal still hums with power. The screen shows a local map with strange distortion patterns centered on the mountain ridge.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_cls_b_f2_pc' }],
      },
      {
        id: 'explored_cls_b_f2_drawer',
        label: 'Open Homeroom Desk',
        position: [14, 1, -10],
        discoveryText: 'Inside a student\'s desk is a collection of rare trading cards. One has been replaced by a small, wooden charm.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_cls_b_f2_drawer' },
          { type: 'addItem', itemId: 'item_defense_talisman' },
        ],
      },
    ],
    gates: [
      { targetAreaId: 'area_classroom_b_floor_1', label: 'Staircase – F1', position: [18, 2, 12] },
      { targetAreaId: 'area_classroom_b_floor_3', label: 'Staircase – F3', position: [-18, 2, 12] },
    ],
  },

  // ── Classroom Building B – Floor 3 ───────────────────────────────────────
  {
    areaId: 'area_classroom_b_floor_3',
    floorColor: '#c4bfb9',
    rooms: [
      { id: 'room_b_f3_corridor', label: 'Top Floor Corridor', position: [0,  1.5,  0], size: [4, 4, 24], color: '#cbd5e1' },
      { id: 'room_b_nurse_room',    label: 'Medical Clinic',    position: [-10, 1.5, -6], size: [12, 3, 10], color: '#fce7f3' },
      { id: 'room_b_rooftop_foyer',label: 'Rooftop Entrance',  position: [10,  1.5, -6], size: [10, 3, 8], color: '#e5e7eb' },
      { id: 'room_b_counselor',    label: 'Counselor Office',  position: [0,  1.5,  10], size: [8, 3, 6], color: '#fef3c7' },
    ],
    npcs: [
      { npcId: 'npc_club_president_dai', position: [0, 1, 2], color: '#a78bfa' },
    ],
    decorations: [
      { id: 'deco_b_f3_pillar_1', type: 'pillar',    position: [0, 2, -8], color: '#94a3b8' },
      { id: 'deco_b_f3_bed_1',    type: 'desk',      position: [-12, 0, -8], color: '#f1f5f9', label: 'Infirmary Bed' },
      { id: 'deco_b_f3_bed_2',    type: 'desk',      position: [-8, 0, -8], color: '#f1f5f9', label: 'Infirmary Bed' },
      { id: 'deco_b_f3_locker_1', type: 'locker',    position: [-1.8, 0, -2], color: '#9ca3af' },
      { id: 'deco_b_f3_sign_exit',type: 'sign',      position: [8, 1.2, -4], color: '#166534', label: 'Rooftop' },
    ],
    explorationPoints: [
      {
        id: 'explored_cls_b_f3_locker',
        label: 'Inspect Suspicious Locker',
        position: [-1.8, 1, -2],
        discoveryText: 'A locker with a sticker of a yokai on it — hand-drawn, not from any official material. The inside smells like old paper and something sweet.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_cls_b_f3_locker' }],
      },
      {
        id: 'explored_cls_b_f3_cabinet',
        label: 'Search Medical Cabinet',
        position: [-14, 1.1, -6],
        discoveryText: 'The cabinet contains standard first aid supplies, but hidden at the back is a small bottle of "Vitality Drops" that smells of sweet blossoms.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_cls_b_f3_cabinet' },
          { type: 'addItem', itemId: 'item_spirit_water' },
        ],
      },
      {
        id: 'explored_cls_b_f3_records',
        label: 'Read Student Health Records',
        position: [0, 1, 11],
        discoveryText: 'Health records for several students mention "recurring nightmares of a white fox." The ink is fresh.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_cls_b_f3_records' }],
      },
    ],
    gates: [
      { targetAreaId: 'area_classroom_b_floor_2', label: 'Staircase – F2', position: [-18, 2, 10] },
    ],
  },

  // ── Old Library – Floor 1 ─────────────────────────────────────────────────
  {
    areaId: 'area_old_library_floor_1',
    floorColor: '#c9b99a',
    rooms: [
      { id: 'room_lib_lobby',      label: 'Grand Lobby',       position: [0,  1.5,  14], size: [12, 4, 8], color: '#cbd5e1' },
      { id: 'room_lib_main_hall',    label: 'Great Reading Hall', position: [0,  1.5, -4], size: [14, 5, 20], color: '#fef3c7' },
      { id: 'room_lib_reference',    label: 'Reference Section', position: [-12, 1.5,  4], size: [8,  3, 10], color: '#fef9c3' },
      { id: 'room_lib_quiet_study',  label: 'Quiet Study Annex', position: [12,  1.5,  4], size: [8,  3, 10], color: '#f0fdf4' },
      { id: 'room_lib_periodicals',  label: 'Periodicals',       position: [0,  1.5, -18], size: [10, 3, 6], color: '#e0f2fe' },
    ],
    npcs: [
      { npcId: 'npc_librarian_sara', position: [0, 1, 8], color: '#7c3aed' },
    ],
    yokai: [
      { yokaiId: 'yokai_lantern_puff_placeholder', name: 'Lantern Puff', position: [-10, 0.5, -6], color: '#facc15' },
    ],
    decorations: [
      { id: 'deco_lib_f1_pillar_1', type: 'pillar',    position: [-5, 2.5, 0], color: '#94a3b8', scale: 1.2 },
      { id: 'deco_lib_f1_pillar_2', type: 'pillar',    position: [5, 2.5, 0], color: '#94a3b8', scale: 1.2 },
      { id: 'deco_lib_f1_pillar_3', type: 'pillar',    position: [-5, 2.5, -10], color: '#94a3b8', scale: 1.2 },
      { id: 'deco_lib_f1_pillar_4', type: 'pillar',    position: [5, 2.5, -10], color: '#94a3b8', scale: 1.2 },
      { id: 'deco_lib_f1_shelf_1', type: 'bookshelf', position: [-14, 0,  -2], color: '#92400e' },
      { id: 'deco_lib_f1_shelf_2', type: 'bookshelf', position: [-14, 0,   2], color: '#92400e' },
      { id: 'deco_lib_f1_shelf_3', type: 'bookshelf', position: [-14, 0,   6], color: '#78350f' },
      { id: 'deco_lib_f1_shelf_4', type: 'bookshelf', position: [14,  0,  -2], color: '#92400e' },
      { id: 'deco_lib_f1_shelf_5', type: 'bookshelf', position: [14,  0,   2], color: '#92400e' },
      { id: 'deco_lib_f1_desk_1',  type: 'desk',      position: [4,   0,   6], color: '#78350f' },
      { id: 'deco_lib_f1_desk_2',  type: 'desk',      position: [-4,  0,   6], color: '#78350f' },
      { id: 'deco_lib_f1_chair_1', type: 'chair',     position: [4,   0,   8], color: '#6b7280' },
      { id: 'deco_lib_f1_chair_2', type: 'chair',     position: [-4,  0,   8], color: '#6b7280' },
      { id: 'deco_lib_f1_locker_1', type: 'locker',    position: [-5, 0, 16], color: '#94a3b8' },
      { id: 'deco_lib_f1_locker_2', type: 'locker',    position: [5, 0, 16], color: '#94a3b8' },
      { id: 'deco_lib_f1_sign_ref', type: 'sign',      position: [-10, 1.2, 8], color: '#1e40af', label: 'Reference' },
    ],
    explorationPoints: [
      {
        id: 'explored_library_f1_shelf',
        label: 'Browse Old Bookshelf',
        position: [-14, 1, -2],
        discoveryText: 'A shelf of books no student has touched in years. One thin volume has no title — inside are hand-drawn illustrations of yokai that do not appear in any official catalog.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_library_f1_shelf' }],
      },
      {
        id: 'explored_library_f1_map',
        label: 'Inspect Faded Map',
        position: [12, 1.2, -4],
        discoveryText: 'A map of the regional coast as it looked fifty years ago. The area where the shopping street now stands is marked with a red seal.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_library_f1_map' },
          { type: 'addItem', itemId: 'item_old_scroll' },
        ],
      },
      {
        id: 'explored_library_f1_ladder',
        label: 'Climb Rolling Ladder',
        position: [14, 1.5, 6],
        discoveryText: 'The ladder creaks as you climb. On the very top shelf, hidden behind a set of encyclopedias, is a small, dusty talisman.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_library_f1_ladder' },
          { type: 'addItem', itemId: 'item_defense_talisman' },
        ],
      },
      {
        id: 'explored_library_f1_periodical',
        label: 'Check Newspaper Rack',
        position: [0, 1, -20],
        discoveryText: 'A headline from twenty years ago mentions "unexplained lights over the school rooftop." The rest of the article is torn away.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_library_f1_periodical' },
        ],
      },
    ],
    gates: [
      { targetAreaId: 'area_central_courtyard',     label: 'Exit to Campus',    position: [4,  2, 27] },
      { targetAreaId: 'area_old_library_entrance', label: 'Library Entrance',  position: [0,  2, 22] },
      { targetAreaId: 'area_old_library_floor_2',  label: 'Staircase – F2',    position: [15, 2, 0] },
    ],
  },

  // ── Old Library – Floor 2 ─────────────────────────────────────────────────
  {
    areaId: 'area_old_library_floor_2',
    floorColor: '#b5a58a',
    rooms: [
      { id: 'room_f2_archive_hall', label: 'Archive Grand Hall', position: [0,  1.5,  0], size: [16, 4, 12], color: '#d97706' },
      { id: 'room_library_restricted',label: 'Forbidden Vault',  position: [12,  1.5, -6], size: [8, 3, 10], color: '#dc2626' },
      { id: 'room_library_catalog',   label: 'Ancient Catalog',  position: [-12, 1.5, -6], size: [8, 3, 8], color: '#fde68a' },
      { id: 'room_research_nook',    label: 'Hidden Research',   position: [0,  1.5,  12], size: [10, 3, 6], color: '#4b5563' },
    ],
    encounters: [
      { enemyId: 'yokai_jibanyan_placeholder', position: [0, 1, -4], label: 'Archive Sentinel [E]' },
    ],
    decorations: [
      { id: 'deco_lib_f2_shelf_1', type: 'bookshelf', position: [-14, 0,  -4], color: '#78350f' },
      { id: 'deco_lib_f2_shelf_2', type: 'bookshelf', position: [-14, 0,   0], color: '#78350f' },
      { id: 'deco_lib_f2_shelf_3', type: 'bookshelf', position: [14,  0,  -4], color: '#78350f' },
      { id: 'deco_lib_f2_shelf_4', type: 'bookshelf', position: [14,  0,   0], color: '#78350f' },
      { id: 'deco_lib_f2_desk_1',  type: 'desk',      position: [4,  0,   4], color: '#78350f', label: 'Lector Desk' },
      { id: 'deco_lib_f2_desk_2',  type: 'desk',      position: [-4, 0,   4], color: '#78350f', label: 'Lector Desk' },
      { id: 'deco_lib_f2_pillar_1', type: 'pillar',    position: [-8, 2, -10], color: '#57534e' },
      { id: 'deco_lib_f2_pillar_2', type: 'pillar',    position: [8,  2, -10], color: '#57534e' },
    ],
    explorationPoints: [
      {
        id: 'explored_library_f2_cabinet',
        label: 'Try Archive Cabinet',
        position: [-13, 1, -7],
        discoveryText: 'A locked archive cabinet. The lock is worn but solid. A small tag reads: "Cross-reference: Yokai incidents 1970–present. Access restricted."',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_library_f2_cabinet' }],
      },
      {
        id: 'explored_library_f2_seal',
        label: 'Examine Floor Seal',
        position: [12, 0.2, -6],
        discoveryText: 'A protective circle is drawn on the floor of the vault. It seems to be holding something in, rather than keeping things out.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_library_f2_seal' },
          { type: 'addItem', itemId: 'item_spirit_essence' },
        ],
      },
      {
        id: 'explored_library_f2_microfilm',
        label: 'Check Microfilm Reader',
        position: [0, 1, 13],
        discoveryText: 'The reader is frozen on an image of the school before the old library was built. There was a shrine where the courtyard is now.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_library_f2_microfilm' }],
      },
    ],
    randomEvents: [
      {
        id: 'event_library_f2_creak',
        position: [0, 1, 0],
        radius: 8,
        probability: 0.5,
        cooldownFlag: 'event_library_f2_creak_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_library_f2_creak_fired' },
        label: 'Echoing Whispers',
      },
    ],
    gates: [
      { targetAreaId: 'area_old_library_floor_1', label: 'Staircase – F1', position: [10, 2, 0] },
    ],
  },

  // ── Club Building – Exterior ──────────────────────────────────────────────
  {
    areaId: 'area_club_building_exterior',
    floorColor: '#94a3b8',
    buildings: [
      { position: [0, 3, -8], color: '#475569' },
    ],
    decorations: [
      { id: 'deco_club_ext_bush_1',  type: 'bush',        position: [-4, 0.4, -3], color: '#16a34a' },
      { id: 'deco_club_ext_bush_2',  type: 'bush',        position: [4,  0.4, -3], color: '#15803d' },
      { id: 'deco_club_ext_sign',    type: 'sign',        position: [0,  1,    8], color: '#7c3aed', label: 'Club Building' },
      { id: 'deco_club_ext_noticeb', type: 'sign',        position: [-6, 1,    3], color: '#1e40af', label: 'Club Notices' },
    ],
    gates: [
      { targetAreaId: 'area_student_plaza',      label: 'Student Plaza',     position: [0, 2, 14] },
      { targetAreaId: 'area_club_building_floor_1',label: 'Enter Building', position: [0, 2, -18] },
    ],
  },

  // ── Club Building – Floor 1 ───────────────────────────────────────────────
  {
    areaId: 'area_club_building_floor_1',
    floorColor: '#e2e8f0',
    rooms: [
      { id: 'room_club_f1_lobby', label: 'Club Foyer',          position: [0,  1.5,  10], size: [10, 3, 6], color: '#cbd5e1' },
      { id: 'room_club_main',    label: 'Main Activities Room', position: [0,  1.5, -4], size: [14, 4, 16], color: '#e0e7ff' },
      { id: 'room_club_cooking', label: 'Cooking Club',         position: [-12, 1.5,  4], size: [10, 3, 8], color: '#fef9c3' },
      { id: 'room_club_drama',   label: 'Drama Rehearsal',      position: [12,  1.5,  4], size: [10, 3, 10], color: '#fee2e2' },
      { id: 'room_club_storage', label: 'Basement Storage',     position: [0,  1.5, -16], size: [8,  3, 8], color: '#e5e7eb' },
    ],
    npcs: [
      { npcId: 'npc_club_president_dai', position: [0, 1, 8], color: '#a78bfa' },
    ],
    yokai: [
      { yokaiId: 'yokai_lunchbox_wisp_placeholder', name: 'Lunchbox Wisp', position: [-10, 0.5, 4], color: '#fb923c' },
    ],
    decorations: [
      { id: 'deco_club_f1_pillar_1', type: 'pillar', position: [-5, 2, -10], color: '#94a3b8' },
      { id: 'deco_club_f1_pillar_2', type: 'pillar', position: [5,  2, -10], color: '#94a3b8' },
      { id: 'deco_club_f1_desk_1',  type: 'desk',  position: [4,  0, 4], color: '#78350f' },
      { id: 'deco_club_f1_desk_2',  type: 'desk',  position: [-4, 0, 4], color: '#78350f' },
      { id: 'deco_club_f1_vending', type: 'vending_machine', position: [-1.8, 0, 8], color: '#ef4444' },
      { id: 'deco_club_f1_crate_1', type: 'crate', position: [2, 0.4, -14], color: '#a16207' },
    ],
    explorationPoints: [
      {
        id: 'explored_club_f1_pot',
        label: 'Inspect Large Soup Pot',
        position: [-13, 1, 4],
        discoveryText: 'A pot from the Cooking Club. It\'s still warm, though no one is around. Inside is a single, perfectly round rice ball.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_club_f1_pot' },
          { type: 'addItem', itemId: 'item_rice_ball' },
        ],
      },
      {
        id: 'explored_club_f1_costume',
        label: 'Search Costume Trunk',
        position: [13, 0.5, 6],
        discoveryText: 'The Drama Club\'s trunk is overflowing with props. Hidden under a velvet cape is a mask that looks suspiciously like a real yokai face.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_club_f1_costume' },
          { type: 'addItem', itemId: 'item_scary_mask' },
        ],
      },
      {
        id: 'explored_club_f1_notice_board',
        label: 'Read Club Notice Board',
        position: [0, 1.2, 12],
        discoveryText: 'A dense notice board. Pinned to the center: "Confirmed sighting: rooftop of Building B, 11 PM. Shape matches 3 existing yokai profiles."',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_club_f1_notice_board' }],
      },
    ],
    gates: [
      { targetAreaId: 'area_club_building_exterior', label: 'Exit Building',  position: [0,  2, 22] },
      { targetAreaId: 'area_club_building_floor_2',  label: 'Staircase – F2', position: [15, 2, 10] },
    ],
  },

  // ── Club Building – Floor 2 ───────────────────────────────────────────────
  {
    areaId: 'area_club_building_floor_2',
    floorColor: '#cbd5e1',
    rooms: [
      { id: 'room_club_f2_hall',    label: 'Upper Club Corridor', position: [0,  1.5,  0], size: [4, 4, 20], color: '#cbd5e1' },
      { id: 'room_club_paranormal',label: 'Paranormal Research', position: [-10, 1.5, -6], size: [12, 3, 10], color: '#4b5563' },
      { id: 'room_club_art_studio',label: 'Art & Design Studio', position: [10,  1.5, -6], size: [12, 3, 12], color: '#fdf4ff' },
      { id: 'room_club_radio',     label: 'School Radio Booth', position: [0,  1.5,  10], size: [8, 3, 6], color: '#dcfce7' },
    ],
    encounters: [
      { enemyId: 'yokai_roughraff_placeholder', position: [-8, 1, -6], label: 'Research Poltergeist [E]' },
    ],
    decorations: [
      { id: 'deco_club_f2_pillar_1', type: 'pillar', position: [0, 2, -6], color: '#94a3b8' },
      { id: 'deco_club_f2_desk_1',   type: 'desk',   position: [-12, 0, -8], color: '#334155', label: 'Research Desk' },
      { id: 'deco_club_f2_desk_2',   type: 'desk',   position: [12, 0, -8], color: '#78350f', label: 'Easel Station' },
      { id: 'deco_club_f2_shelf_1',  type: 'bookshelf', position: [-14, 0, -4], color: '#1e293b' },
      { id: 'deco_club_f2_locker_1', type: 'locker', position: [-1.8, 0, -2], color: '#9ca3af' },
    ],
    explorationPoints: [
      {
        id: 'explored_club_f2_radio',
        label: 'Check Radio Console',
        position: [0, 1.1, 11],
        discoveryText: 'The broadcast equipment is on. Instead of music, it\'s picking up a rhythmic tapping sound that seems to come from deep underground.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_club_f2_radio' }],
      },
      {
        id: 'explored_club_f2_canvas',
        label: 'Inspect Unfinished Canvas',
        position: [14, 1.2, -6],
        discoveryText: 'The painting is of a local mountain. A trail that doesn\'t exist on regular maps is clearly visible, leading to a cave entrance.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_club_f2_canvas' },
          { type: 'addItem', itemId: 'item_old_scroll' },
        ],
      },
      {
        id: 'explored_club_f2_art_box',
        label: 'Examine Art Supply Box',
        position: [12, 1, -8],
        discoveryText: 'A box of old art supplies. Some brushes appear handmade — the bristles are unlike any craft store material. One brush has a faint glow at its tip.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_club_f2_art_box' }],
      },
    ],
    gates: [
      { targetAreaId: 'area_club_building_floor_1', label: 'Staircase – F1', position: [-15, 2, 8] },
    ],
  },

  // ── Campus Cafeteria ──────────────────────────────────────────────────────
  {
    areaId: 'area_cafeteria',
    floorColor: '#fef3c7',
    rooms: [
      { id: 'room_cafeteria_hall',   label: 'Main Dining Hall', position: [0, 1.5, -8], size: [20, 3, 14], color: '#fef3c7' },
      { id: 'room_cafeteria_service',label: 'Food Service Line',position: [0, 1.5,  2], size: [16, 3, 4], color: '#fde68a' },
      { id: 'room_cafeteria_kitchen',label: 'Industrial Kitchen',position: [0, 1.5,  10], size: [12, 3, 10], color: '#fef9c3' },
      { id: 'room_cafeteria_pantry', label: 'Cold Storage',     position: [-10, 1.5, 10], size: [6, 3, 6], color: '#eff6ff' },
    ],
    npcs: [
      { npcId: 'npc_cafeteria_nene', position: [0, 1, 3], color: '#f97316' },
    ],
    passersby: [
      {
        id: 'pass_cafe_diner_a',
        color: '#bfdbfe',
        waypoints: [[-8, 1, -12], [-4, 1, -8], [4, 1, -8], [8, 1, -12]],
        speed: 0.9,
        pauseDuration: 2.5,
      },
      {
        id: 'pass_cafe_diner_b',
        color: '#bbf7d0',
        waypoints: [[6, 1, -4], [2, 1, -6], [-2, 1, -10], [2, 1, -14]],
        speed: 1.0,
        pauseDuration: 3.0,
      },
    ],
    yokai: [
      { yokaiId: 'yokai_receipt_sprite_placeholder', name: 'Receipt Sprite', position: [8, 0.5, -10], color: '#fbbf24' },
    ],
    encounters: [
      { enemyId: 'yokai_receipt_sprite_placeholder', position: [-8, 1, -12], label: 'Rogue Receipt [E]' },
    ],
    decorations: [
      { id: 'deco_cafe_pillar_1',   type: 'pillar',         position: [-7, 1.5, -8], color: '#94a3b8', scale: 0.8 },
      { id: 'deco_cafe_pillar_2',   type: 'pillar',         position: [7,  1.5, -8], color: '#94a3b8', scale: 0.8 },
      { id: 'deco_cafe_pillar_3',   type: 'pillar',         position: [-7, 1.5, -2], color: '#94a3b8', scale: 0.8 },
      { id: 'deco_cafe_pillar_4',   type: 'pillar',         position: [7,  1.5, -2], color: '#94a3b8', scale: 0.8 },
      { id: 'deco_cafe_bench_1',   type: 'bench',          position: [12,  0.2, -10], color: '#92400e' },
      { id: 'deco_cafe_bench_2',   type: 'bench',          position: [-12, 0.2, -10], color: '#92400e' },
      { id: 'deco_cafe_bench_3',   type: 'bench',          position: [12,  0.2, -13], color: '#92400e' },
      { id: 'deco_cafe_bench_4',   type: 'bench',          position: [-12, 0.2, -13], color: '#92400e' },
      { id: 'deco_cafe_vending_1', type: 'vending_machine',position: [-14, 0,    0], color: '#ef4444' },
      { id: 'deco_cafe_vending_2', type: 'vending_machine',position: [-14, 0,   -3], color: '#3b82f6' },
      { id: 'deco_cafe_crate_1',    type: 'crate',           position: [6,  0.4,   12], color: '#a16207' },
      { id: 'deco_cafe_crate_2',    type: 'crate',           position: [4,  0.4,   14], color: '#a16207' },
      { id: 'deco_cafe_desk_1',    type: 'desk',           position: [0,  0,    3], color: '#78350f', label: 'Counter' },
    ],
    restPoints: [
      { id: 'rest_cafeteria_bench_a', position: [12, 0.3, -11.5], label: 'Sit and Rest', healPct: 1.0 },
      { id: 'rest_cafeteria_bench_b', position: [-12, 0.3, -11.5], label: 'Sit and Rest', healPct: 1.0 },
    ],
    explorationPoints: [
      {
        id: 'explored_cafeteria_vending',
        label: 'Inspect Vending Machine',
        position: [-13, 1, -1.5],
        discoveryText: 'A vending machine stocked with drinks you have never seen before. One button has a label in a script that could be yokai writing.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_cafeteria_vending' }],
      },
      {
        id: 'explored_cafeteria_kitchen_note',
        label: 'Search Kitchen Counter',
        position: [4, 1, 10],
        discoveryText: 'A recipe for "Spirit Stew" is taped to the tile wall. It calls for ingredients that definitely are not found in the local supermarket.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_cafeteria_kitchen_note' },
          { type: 'addItem', itemId: 'item_scrap_of_paper' },
        ],
      },
      {
        id: 'explored_cafeteria_table_lost',
        label: 'Look Under Table',
        position: [12, 0.4, -11.5],
        discoveryText: 'You find a small, child-sized sneaker. It feels incredibly heavy, as if made of lead.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_cafeteria_table_lost' },
        ],
      },
      {
        id: 'explored_cafeteria_freezer',
        label: 'Check Freezer Door',
        position: [-10, 1.2, 12],
        discoveryText: 'The freezer is surprisingly warm. Inside, instead of ice, you see hundreds of small, flickering blue sparks.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_cafeteria_freezer' },
          { type: 'addItem', itemId: 'item_stardust_mote' },
        ],
      },
    ],
    randomEvents: [
      {
        id: 'event_cafeteria_lights',
        position: [0, 1, -8],
        radius: 10,
        probability: 0.35,
        cooldownFlag: 'event_cafeteria_lights_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_cafeteria_lights_fired' },
        label: 'Flickering Lights',
      },
    ],
    gates: [
      { targetAreaId: 'area_central_courtyard', label: 'Exit to Campus',  position: [4, 2, 18] },
      { targetAreaId: 'area_shopping_street',   label: 'Shopping Street',  position: [0, 2, 18] },
    ],
  },

  // ── Shrine Storage House ──────────────────────────────────────────────────
  {
    areaId: 'area_shrine_storage',
    floorColor: '#f5f0e8',
    rooms: [
      { id: 'room_shrine_foyer',         label: 'Shrine Foyer',      position: [0,  1.5,  8],  size: [8, 3, 4], color: '#f5f0e8' },
      { id: 'room_shrine_main_storage',   label: 'Main Ritual Vault', position: [0,  1.5, -4],  size: [12, 4, 12], color: '#f5f0e8' },
      { id: 'room_shrine_offering_prep',  label: 'Offering Preparation',position: [-10, 1.5,  0],  size: [8, 3, 8], color: '#fde68a' },
      { id: 'room_shrine_artifact_room', label: 'Artifact Archive',   position: [10,  1.5,  0],  size: [8, 3, 8], color: '#fef3c7' },
    ],
    yokai: [
      { yokaiId: 'yokai_bell_leaf_placeholder', name: 'Bell Leaf', position: [-12, 0.5, -2], color: '#86efac' },
    ],
    decorations: [
      { id: 'deco_shrine_stor_crate_1', type: 'crate',  position: [-8, 0.4, -6], color: '#78350f' },
      { id: 'deco_shrine_stor_crate_2', type: 'crate',  position: [-8, 0.4, -4], color: '#78350f' },
      { id: 'deco_shrine_stor_torii',   type: 'torii',  position: [0,  0,    12], color: '#991b1b', scale: 0.6 },
      { id: 'deco_shrine_stor_pillar_1', type: 'pillar', position: [-4, 2, -10], color: '#991b1b' },
      { id: 'deco_shrine_stor_pillar_2', type: 'pillar', position: [4,  2, -10], color: '#991b1b' },
      { id: 'deco_shrine_stor_lantern',  type: 'lantern', position: [12, 0, 2], color: '#fde68a' },
    ],
    explorationPoints: [
      {
        id: 'explored_shrine_offering_box',
        label: 'Examine Offering Box',
        position: [-11, 1, 2],
        discoveryText: 'A lacquered wooden box used for shrine offerings. Something inside hums softly — the same frequency as Bell Leaf.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_shrine_offering_box' }],
      },
      {
        id: 'explored_shrine_old_bell',
        label: 'Search Dust-Covered Bell',
        position: [0, 1.2, -6],
        discoveryText: 'The bell is enormous and made of dark, weathered bronze. When you touch it, the air in the room suddenly becomes ice cold.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_shrine_old_bell' },
          { type: 'addItem', itemId: 'item_spirit_water' },
        ],
      },
      {
        id: 'explored_shrine_ritual_mask',
        label: 'Inspect Artifact Shelf',
        position: [12, 1, -2],
        discoveryText: 'Shelves filled with ritual masks. One has been carved to look like a noko, but the eyes are set with real emeralds.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_shrine_ritual_mask' },
          { type: 'addItem', itemId: 'item_lucky_coin' },
        ],
      },
    ],
    gates: [
      { targetAreaId: 'area_shrine_path', label: 'Shrine Path', position: [0, 2, 18] },
    ],
  },

  // ── Sports Field ──────────────────────────────────────────────────────────
  {
    areaId: 'area_sports_field',
    floorColor: '#4ade80',
    buildings: [
      { position: [-12, 1.5, -10], color: '#78350f' },
    ],
    roads: [
      { id: 'road_field_access', position: [0, 0.05, 10], length: 10, width: 4, orientation: 'z', color: '#374151' },
    ],
    decorations: [
      { id: 'deco_field_bench_1', type: 'bench',      position: [8,  0.2,  5],  color: '#78350f' },
      { id: 'deco_field_bench_2', type: 'bench',      position: [-8, 0.2,  5],  color: '#78350f' },
      { id: 'deco_field_tree_1',  type: 'tree',       position: [12, 0,   -5],  color: '#15803d' },
      { id: 'deco_field_tree_2',  type: 'tree',       position: [-12,0,   -5],  color: '#166534' },
      { id: 'deco_field_sign',    type: 'sign',       position: [0,  1,   10],  color: '#1e40af', label: 'Sports Field' },
      { id: 'deco_field_lamp',    type: 'street_lamp',position: [6,  0,    0],  color: '#fde68a' },
      { id: 'deco_field_tree_3',  type: 'tree',       position: [12, 0,   -13], color: '#15803d', scale: 1.25 },
      { id: 'deco_field_tree_4',  type: 'tree',       position: [-12,0,   -13], color: '#166534', scale: 1.25 },
      { id: 'deco_field_marker_forest', type: 'trail_marker', position: [2, 0, -14], color: '#365314', label: 'Forest' },
      { id: 'deco_field_grass_1', type: 'grass_patch', position: [-6, 0, -10], color: '#22c55e', scale: 1.2 },
      { id: 'deco_field_grass_2', type: 'grass_patch', position: [6, 0, -10], color: '#16a34a', scale: 1.2 },
    ],
    npcs: [
      { npcId: 'npc_masked_stranger', position: [8, 1, -5], color: '#374151' },
    ],
    yokai: [
      { yokaiId: 'yokai_noko_placeholder', name: 'Noko', position: [-5, 0.5, -4], color: '#a3e635' },
    ],
    encounters: [
      { enemyId: 'yokai_komasan_placeholder', position: [0, 1, -10], label: 'Field Shadow [E]' },
    ],
    explorationPoints: [
      {
        id: 'explored_sports_tree_hollow',
        label: 'Look Inside Tree Hollow',
        position: [-12, 1, -5],
        discoveryText: 'A large hollow worn smooth at the base of an old camphor tree. Inside, arranged carefully: three small stones, a folded paper, and a dried flower of a species not native to this region.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_sports_tree_hollow' }],
      },
    ],
    randomEvents: [
      {
        id: 'event_sports_field_whistle',
        position: [0, 1, 5],
        radius: 3,
        probability: 0.3,
        cooldownFlag: 'event_sports_field_whistle_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_sports_field_whistle_fired' },
        label: 'Phantom Whistle Zone',
      },
    ],
    gates: [
      { targetAreaId: 'area_student_plaza', label: 'Student Plaza', position: [0, 2, 14] },
      { targetAreaId: 'area_deep_forest_trail', label: 'Forest Trail', position: [0, 2, -18] },
    ],
  },

  // ── Shrine Grounds ───────────────────────────────────────────────────────
  {
    areaId: 'area_shrine_grounds',
    floorColor: '#20351f',
    buildings: [
      { position: [0, 2.5, -14], color: '#7f1d1d' },
      { position: [-12, 1.5, -4], color: '#4d7c0f' },
      { position: [12, 1.5, -4], color: '#4d7c0f' },
    ],
    roads: [
      { id: 'road_shrine_ground_main', position: [0, 0.05, 0], length: 28, width: 4, orientation: 'z', color: '#57534e' },
      { id: 'road_shrine_ground_cross', position: [0, 0.05, -4], length: 24, width: 3, orientation: 'x', color: '#44403c' },
      { id: 'road_shrine_ground_side', position: [-8, 0.05, 4], length: 12, width: 2.5, orientation: 'z', color: '#3f3f46' },
    ],
    npcs: [
      { npcId: 'npc_shrine_caretaker_emi', position: [0, 1, -6], color: '#dc2626' },
    ],
    yokai: [
      { yokaiId: 'yokai_lantern_puff_placeholder', name: 'Lantern Puff', position: [-7, 0.5, -2], color: '#facc15' },
      { yokaiId: 'yokai_bell_leaf_placeholder', name: 'Bell Leaf', position: [7, 0.5, -2], color: '#86efac' },
    ],
    decorations: [
      { id: 'deco_shrine_ground_torii_1', type: 'torii', position: [0, 0, 10], color: '#991b1b', scale: 1.15 },
      { id: 'deco_shrine_ground_torii_2', type: 'torii', position: [0, 0, 2], color: '#7f1d1d', scale: 0.95 },
      { id: 'deco_shrine_ground_water', type: 'water_patch', position: [-8, 0, 4], color: '#38bdf8', scale: 1.2 },
      { id: 'deco_shrine_ground_lantern_l_1', type: 'lantern', position: [-3, 0, 8], color: '#fde68a' },
      { id: 'deco_shrine_ground_lantern_r_1', type: 'lantern', position: [3, 0, 8], color: '#fde68a' },
      { id: 'deco_shrine_ground_lantern_l_2', type: 'lantern', position: [-3, 0, 3], color: '#fde68a' },
      { id: 'deco_shrine_ground_lantern_r_2', type: 'lantern', position: [3, 0, 3], color: '#fde68a' },
      { id: 'deco_shrine_ground_tree_1', type: 'tree', position: [-13, 0, 8], color: '#166534', scale: 1.25 },
      { id: 'deco_shrine_ground_tree_2', type: 'tree', position: [13, 0, 8], color: '#14532d', scale: 1.25 },
      { id: 'deco_shrine_ground_tree_3', type: 'tree', position: [-14, 0, -8], color: '#166534', scale: 1.35 },
      { id: 'deco_shrine_ground_tree_4', type: 'tree', position: [14, 0, -8], color: '#14532d', scale: 1.35 },
      { id: 'deco_shrine_ground_offering_sign', type: 'sign', position: [-6, 1, -10], color: '#78350f', label: 'Offering Path' },
      { id: 'deco_shrine_ground_stones_1', type: 'rock', position: [-5, 0.2, -6], color: '#78716c', scale: 1.2 },
      { id: 'deco_shrine_ground_stones_2', type: 'rock', position: [5, 0.2, -6], color: '#57534e', scale: 1.1 },
      { id: 'deco_shrine_ground_fence_l_1', type: 'fence', position: [-8, 0.35, 11], color: '#78350f', scale: 1.2 },
      { id: 'deco_shrine_ground_fence_l_2', type: 'fence', position: [-10.5, 0.35, 11], color: '#78350f', scale: 1.2 },
      { id: 'deco_shrine_ground_fence_r_1', type: 'fence', position: [8, 0.35, 11], color: '#78350f', scale: 1.2 },
      { id: 'deco_shrine_ground_fence_r_2', type: 'fence', position: [10.5, 0.35, 11], color: '#78350f', scale: 1.2 },
      { id: 'deco_shrine_ground_grass_1', type: 'grass_patch', position: [-9, 0, 2], color: '#4d7c0f', scale: 1.25 },
      { id: 'deco_shrine_ground_grass_2', type: 'grass_patch', position: [9, 0, 2], color: '#3f6212', scale: 1.15 },
      { id: 'deco_shrine_ground_grass_3', type: 'grass_patch', position: [-2, 0, -11], color: '#4d7c0f', scale: 1.2 },
      { id: 'deco_shrine_ground_stump_1', type: 'stump', position: [10, 0, -12], color: '#78350f', scale: 0.95 },
      { id: 'deco_shrine_ground_marker_forest', type: 'trail_marker', position: [2, 0, -16], color: '#365314', label: 'Forest' },
    ],
    explorationPoints: [
      {
        id: 'explored_shrine_ground_offering_stones',
        label: 'Inspect Offering Stones',
        position: [-5, 1, -6],
        discoveryText: 'The stones are arranged in a careful ring. Small scratches mark the inside edges, as if something circled here many times.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_shrine_ground_offering_stones' }],
      },
      {
        id: 'explored_shrine_ground_purification',
        label: 'Search Purification Fountain',
        position: [-8, 0.5, 4],
        discoveryText: 'The water is crystal clear. Hidden at the bottom of the stone basin is a smooth, white pebble that feels unnaturally light.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_shrine_ground_purification' },
          { type: 'addItem', itemId: 'item_lucky_coin' },
        ],
      },
      {
        id: 'explored_shrine_ground_notice',
        label: 'Read Faded Notice',
        position: [-6, 1, -10],
        discoveryText: 'A notice about an upcoming festival, dated several years ago. A small handwritten note at the bottom says: "The trees are listening now."',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_shrine_ground_notice' }],
      },
    ],
    randomEvents: [
      {
        id: 'event_shrine_ground_lantern_flicker',
        position: [0, 1, 3],
        radius: 2.8,
        probability: 0.45,
        cooldownFlag: 'event_shrine_ground_lantern_flicker_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_shrine_ground_lantern_flicker_fired' },
        label: 'Lantern Flicker Zone',
      },
    ],
    gates: [
      { targetAreaId: 'area_shrine_path', label: 'Shrine Path', position: [0, 2, 15] },
      { targetAreaId: 'area_deep_forest_trail', label: 'Deep Forest Trail', position: [0, 2, -20] },
    ],
  },

  // ── Deep Forest Trail ────────────────────────────────────────────────────
  {
    areaId: 'area_deep_forest_trail',
    floorColor: '#0f2a1a',
    buildings: [
      { position: [-16, 2.5, -8], color: '#14532d' },
      { position: [16, 2.5, -8], color: '#14532d' },
      { position: [-16, 2.5, 8], color: '#166534' },
      { position: [16, 2.5, 8], color: '#166534' },
    ],
    roads: [
      { id: 'road_deep_forest_main', position: [0, 0.05, 0], length: 34, width: 4, orientation: 'z', color: '#3f3f2f' },
      { id: 'road_deep_forest_west_loop', position: [-8, 0.05, -2], length: 14, width: 2.5, orientation: 'z', color: '#2f3a24' },
      { id: 'road_deep_forest_east_loop', position: [8, 0.05, 3], length: 16, width: 2.5, orientation: 'z', color: '#2f3a24' },
      { id: 'road_deep_forest_cross_1', position: [0, 0.05, -8], length: 20, width: 2.5, orientation: 'x', color: '#334026' },
      { id: 'road_deep_forest_cross_2', position: [0, 0.05, 8], length: 18, width: 2.5, orientation: 'x', color: '#334026' },
    ],
    npcs: [
      { npcId: 'npc_forest_ranger_ren', position: [-4, 1, 10], color: '#16a34a' },
    ],
    yokai: [
      { yokaiId: 'yokai_root_murmur_placeholder', name: 'Root Murmur', position: [-8, 0.5, -5], color: '#a3e635' },
      { yokaiId: 'yokai_lantern_puff_placeholder', name: 'Lantern Puff', position: [8, 0.5, 5], color: '#facc15' },
    ],
    encounters: [
      { enemyId: 'yokai_shadow_moth_placeholder', position: [0, 1, -6], label: 'Forest Shadow Moth [E]' },
    ],
    decorations: [
      { id: 'deco_deep_forest_tree_1', type: 'tree', position: [-13, 0, 12], color: '#14532d', scale: 1.5 },
      { id: 'deco_deep_forest_tree_2', type: 'tree', position: [13, 0, 12], color: '#166534', scale: 1.4 },
      { id: 'deco_deep_forest_tree_3', type: 'tree', position: [-14, 0, 4], color: '#14532d', scale: 1.55 },
      { id: 'deco_deep_forest_tree_4', type: 'tree', position: [14, 0, 4], color: '#166534', scale: 1.45 },
      { id: 'deco_deep_forest_tree_5', type: 'tree', position: [-13, 0, -5], color: '#14532d', scale: 1.5 },
      { id: 'deco_deep_forest_tree_6', type: 'tree', position: [13, 0, -5], color: '#166534', scale: 1.45 },
      { id: 'deco_deep_forest_tree_7', type: 'tree', position: [-12, 0, -13], color: '#14532d', scale: 1.4 },
      { id: 'deco_deep_forest_tree_8', type: 'tree', position: [12, 0, -13], color: '#166534', scale: 1.5 },
      { id: 'deco_deep_forest_bush_1', type: 'bush', position: [-5, 0.4, 7], color: '#15803d', scale: 1.2 },
      { id: 'deco_deep_forest_bush_2', type: 'bush', position: [5, 0.4, -7], color: '#166534', scale: 1.2 },
      { id: 'deco_deep_forest_rock_1', type: 'rock', position: [-3, 0.2, -11], color: '#57534e', scale: 1.4 },
      { id: 'deco_deep_forest_rock_2', type: 'rock', position: [4, 0.2, 11], color: '#78716c', scale: 1.2 },
      { id: 'deco_deep_forest_sign', type: 'sign', position: [2, 1, 13], color: '#365314', label: 'Trail Loop' },
      { id: 'deco_deep_forest_stump_1', type: 'stump', position: [-8, 0, 2], color: '#78350f', scale: 1.1 },
      { id: 'deco_deep_forest_stump_2', type: 'stump', position: [9, 0, -3], color: '#92400e', scale: 0.9 },
      { id: 'deco_deep_forest_grass_1', type: 'grass_patch', position: [-4, 0, 12], color: '#4d7c0f', scale: 1.4 },
      { id: 'deco_deep_forest_grass_2', type: 'grass_patch', position: [4, 0, -12], color: '#3f6212', scale: 1.35 },
      { id: 'deco_deep_forest_grass_3', type: 'grass_patch', position: [-10, 0, -1], color: '#4d7c0f', scale: 1.2 },
      { id: 'deco_deep_forest_grass_4', type: 'grass_patch', position: [10, 0, 2], color: '#3f6212', scale: 1.2 },
      { id: 'deco_deep_forest_marker_grove', type: 'trail_marker', position: [-2, 0, -15], color: '#365314', label: 'Grove' },
      { id: 'deco_deep_forest_marker_shrine', type: 'trail_marker', position: [-13, 0, 1], color: '#7f1d1d', label: 'Shrine' },
      { id: 'deco_deep_forest_marker_field', type: 'trail_marker', position: [13, 0, 1], color: '#1e40af', label: 'Field' },
    ],
    explorationPoints: [
      {
        id: 'explored_deep_forest_bent_tree',
        label: 'Inspect Bent Tree',
        position: [-13, 1, -5],
        discoveryText: 'A tree bends over the trail like an arch. Old cord marks around the trunk suggest it was once used as a boundary marker.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_deep_forest_bent_tree' }],
      },
      {
        id: 'explored_deep_forest_stone_marker',
        label: 'Read Stone Marker',
        position: [4, 1, 11],
        discoveryText: 'The stone marker is covered in moss. A modern student ID card has been wedged into a crack, recently placed.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_deep_forest_stone_marker' }],
      },
    ],
    randomEvents: [
      {
        id: 'event_deep_forest_branch_snap',
        position: [0, 1, -10],
        radius: 3.2,
        probability: 0.5,
        cooldownFlag: 'event_deep_forest_branch_snap_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_deep_forest_branch_snap_fired' },
        label: 'Branch Snap Zone',
      },
    ],
    gates: [
      { targetAreaId: 'area_forest_edge', label: 'Forest Edge', position: [0, 2, 18] },
      { targetAreaId: 'area_shrine_grounds', label: 'Shrine Grounds', position: [-18, 2, 0] },
      { targetAreaId: 'area_sports_field', label: 'Sports Field Shortcut', position: [18, 2, 0] },
      { targetAreaId: 'area_bamboo_slope', label: 'Bamboo Slope', position: [-12, 2, 14] },
      { targetAreaId: 'area_ancient_grove', label: 'Ancient Grove', position: [0, 2, -20] },
    ],
  },

  // ── Campus Garden ────────────────────────────────────────────────────────
  {
    areaId: 'area_campus_garden',
    floorColor: '#557a45',
    buildings: [
      { position: [-14, 1.8, -8], color: '#4d7c0f' },
      { position: [14, 1.8, -8], color: '#65a30d' },
    ],
    roads: [
      { id: 'road_garden_main', position: [0, 0.05, 0], length: 28, width: 4, orientation: 'z', color: '#78716c' },
      { id: 'road_garden_cross', position: [0, 0.05, 0], length: 24, width: 3, orientation: 'x', color: '#6b7280' },
      { id: 'road_garden_side_loop', position: [-8, 0.05, -2], length: 16, width: 2.4, orientation: 'z', color: '#57534e' },
    ],
    npcs: [
      { npcId: 'npc_student_hana', position: [-4, 1, 4], color: '#fb7185' },
      { npcId: 'npc_student_rio', position: [4, 1, -4], color: '#60a5fa' },
    ],
    yokai: [
      { yokaiId: 'yokai_noko_placeholder', name: 'Noko', position: [8, 0.5, 5], color: '#a3e635' },
      { yokaiId: 'yokai_lunchbox_wisp_placeholder', name: 'Lunchbox Wisp', position: [-8, 0.5, -5], color: '#fb923c' },
    ],
    decorations: [
      { id: 'deco_garden_flower_1', type: 'flower_patch', position: [-7, 0, 7], color: '#f472b6', scale: 1.4 },
      { id: 'deco_garden_flower_2', type: 'flower_patch', position: [7, 0, 7], color: '#facc15', scale: 1.35 },
      { id: 'deco_garden_flower_3', type: 'flower_patch', position: [-7, 0, -7], color: '#a78bfa', scale: 1.3 },
      { id: 'deco_garden_flower_4', type: 'flower_patch', position: [7, 0, -7], color: '#fb7185', scale: 1.3 },
      { id: 'deco_garden_bench_1', type: 'bench', position: [-3, 0.2, 8], color: '#92400e' },
      { id: 'deco_garden_bench_2', type: 'bench', position: [3, 0.2, -8], color: '#92400e' },
      { id: 'deco_garden_tree_1', type: 'tree', position: [-13, 0, 11], color: '#16a34a', scale: 1.15 },
      { id: 'deco_garden_tree_2', type: 'tree', position: [13, 0, 11], color: '#15803d', scale: 1.15 },
      { id: 'deco_garden_tree_3', type: 'tree', position: [-13, 0, -11], color: '#16a34a', scale: 1.2 },
      { id: 'deco_garden_tree_4', type: 'tree', position: [13, 0, -11], color: '#15803d', scale: 1.2 },
      { id: 'deco_garden_lamp_1', type: 'street_lamp', position: [-5, 0, 0], color: '#fde68a', scale: 0.75 },
      { id: 'deco_garden_lamp_2', type: 'street_lamp', position: [5, 0, 0], color: '#fde68a', scale: 0.75 },
      { id: 'deco_garden_marker_water', type: 'trail_marker', position: [-2, 0, -12], color: '#0369a1', label: 'Stream' },
      { id: 'deco_garden_sign', type: 'sign', position: [0, 1, 11], color: '#166534', label: 'Campus Garden' },
    ],
    explorationPoints: [
      {
        id: 'explored_garden_flower_bed',
        label: 'Inspect Flower Bed',
        position: [-7, 1, 7],
        discoveryText: 'The flower bed is carefully maintained, but one patch grows in a perfect spiral. Tiny footprints circle the petals.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_garden_flower_bed' }],
      },
    ],
    gates: [
      { targetAreaId: 'area_student_plaza', label: 'Student Plaza', position: [0, 2, 16] },
      { targetAreaId: 'area_riverside_walk', label: 'Riverside Walk', position: [0, 2, -18] },
      { targetAreaId: 'area_observation_hill', label: 'Observation Hill', position: [18, 2, 0] },
    ],
  },

  // ── Observation Hill ─────────────────────────────────────────────────────
  {
    areaId: 'area_observation_hill',
    floorColor: '#6b8f3a',
    buildings: [
      { position: [-15, 1.4, -10], color: '#4d7c0f' },
      { position: [15, 1.4, -10], color: '#65a30d' },
    ],
    roads: [
      { id: 'road_hill_main', position: [0, 0.08, 0], length: 28, width: 4, orientation: 'z', color: '#78716c' },
      { id: 'road_hill_overlook', position: [0, 0.12, -8], length: 22, width: 3, orientation: 'x', color: '#6b7280' },
      { id: 'road_hill_side_path', position: [8, 0.06, 2], length: 16, width: 2.4, orientation: 'z', color: '#57534e' },
    ],
    npcs: [
      { npcId: 'npc_student_lookout', position: [0, 1, -6], color: '#6366f1' },
    ],
    yokai: [
      { yokaiId: 'yokai_lantern_puff_placeholder', name: 'Lantern Puff', position: [-7, 0.5, -3], color: '#facc15' },
      { yokaiId: 'yokai_gate_rattle_placeholder', name: 'Gate Rattle', position: [7, 0.5, 3], color: '#fb7185' },
    ],
    decorations: [
      { id: 'deco_hill_bench_1', type: 'bench', position: [-4, 0.2, -8], color: '#92400e' },
      { id: 'deco_hill_bench_2', type: 'bench', position: [4, 0.2, -8], color: '#92400e' },
      { id: 'deco_hill_lamp_1', type: 'street_lamp', position: [-8, 0, -4], color: '#fde68a', scale: 0.75 },
      { id: 'deco_hill_lamp_2', type: 'street_lamp', position: [8, 0, -4], color: '#fde68a', scale: 0.75 },
      { id: 'deco_hill_tree_1', type: 'tree', position: [-13, 0, 8], color: '#15803d', scale: 1.25 },
      { id: 'deco_hill_tree_2', type: 'tree', position: [13, 0, 8], color: '#166534', scale: 1.25 },
      { id: 'deco_hill_tree_3', type: 'tree', position: [-13, 0, -12], color: '#15803d', scale: 1.15 },
      { id: 'deco_hill_tree_4', type: 'tree', position: [13, 0, -12], color: '#166534', scale: 1.15 },
      { id: 'deco_hill_flower_1', type: 'flower_patch', position: [-6, 0, 5], color: '#f472b6', scale: 1.2 },
      { id: 'deco_hill_flower_2', type: 'flower_patch', position: [6, 0, 5], color: '#facc15', scale: 1.2 },
      { id: 'deco_hill_grass_1', type: 'grass_patch', position: [-2, 0, 9], color: '#65a30d', scale: 1.25 },
      { id: 'deco_hill_grass_2', type: 'grass_patch', position: [2, 0, -11], color: '#4d7c0f', scale: 1.2 },
      { id: 'deco_hill_marker_garden', type: 'trail_marker', position: [-2, 0, 12], color: '#166534', label: 'Garden' },
      { id: 'deco_hill_marker_field', type: 'trail_marker', position: [2, 0, -12], color: '#1e40af', label: 'Field' },
      { id: 'deco_hill_overlook_sign', type: 'sign', position: [0, 1, -10], color: '#1e40af', label: 'Overlook' },
    ],
    explorationPoints: [
      {
        id: 'explored_observation_hill_view',
        label: 'Look Over Campus',
        position: [0, 1, -9],
        discoveryText: 'From here the campus paths line up like a map: garden, stream, bamboo, forest. One route marker below seems newer than the rest.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_observation_hill_view' }],
      },
    ],
    randomEvents: [
      {
        id: 'event_hill_wind_chime',
        position: [0, 1, -8],
        radius: 3.2,
        probability: 0.4,
        cooldownFlag: 'event_hill_wind_chime_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_hill_wind_chime_fired' },
        label: 'Hill Wind Zone',
      },
    ],
    gates: [
      { targetAreaId: 'area_campus_garden', label: 'Campus Garden', position: [0, 2, 16] },
      { targetAreaId: 'area_sports_field', label: 'Sports Field', position: [0, 2, -18] },
      { targetAreaId: 'area_wild_meadow', label: 'Wild Meadow', position: [18, 2, 0] },
      { targetAreaId: 'area_small_hill', label: 'Small Hill', position: [-18, 2, 0] },
    ],
  },

  // ── Riverside Walk ───────────────────────────────────────────────────────
  {
    areaId: 'area_riverside_walk',
    floorColor: '#405f4b',
    roads: [
      { id: 'road_river_walk_main', position: [0, 0.05, 0], length: 30, width: 3.4, orientation: 'z', color: '#57534e' },
      { id: 'road_river_bridge_path', position: [0, 0.05, -2], length: 18, width: 2.6, orientation: 'x', color: '#6b7280' },
    ],
    yokai: [
      { yokaiId: 'yokai_lantern_puff_placeholder', name: 'Lantern Puff', position: [-8, 0.5, 3], color: '#facc15' },
      { yokaiId: 'yokai_root_murmur_placeholder', name: 'Root Murmur', position: [8, 0.5, -5], color: '#a3e635' },
    ],
    decorations: [
      { id: 'deco_river_water_1', type: 'water_patch', position: [-8, 0, -2], color: '#0ea5e9', scale: 2.2 },
      { id: 'deco_river_water_2', type: 'water_patch', position: [-8, 0, 5], color: '#0284c7', scale: 1.9 },
      { id: 'deco_river_water_3', type: 'water_patch', position: [-8, 0, -9], color: '#0369a1', scale: 1.8 },
      { id: 'deco_river_bridge', type: 'footbridge', position: [-4, 0, -2], color: '#92400e', scale: 1.15 },
      { id: 'deco_river_tree_1', type: 'tree', position: [12, 0, 10], color: '#166534', scale: 1.35 },
      { id: 'deco_river_tree_2', type: 'tree', position: [12, 0, -10], color: '#14532d', scale: 1.4 },
      { id: 'deco_river_bush_1', type: 'bush', position: [-4, 0.4, 8], color: '#15803d', scale: 1.2 },
      { id: 'deco_river_bush_2', type: 'bush', position: [-4, 0.4, -8], color: '#166534', scale: 1.25 },
      { id: 'deco_river_grass_1', type: 'grass_patch', position: [4, 0, 8], color: '#4d7c0f', scale: 1.3 },
      { id: 'deco_river_grass_2', type: 'grass_patch', position: [5, 0, -8], color: '#3f6212', scale: 1.2 },
      { id: 'deco_river_marker_bamboo', type: 'trail_marker', position: [2, 0, -13], color: '#365314', label: 'Bamboo' },
    ],
    explorationPoints: [
      {
        id: 'explored_riverside_water_edge',
        label: 'Check Stream Edge',
        position: [-8, 1, 5],
        discoveryText: 'The stream is shallow and clear. Smooth stones form a pattern that looks almost like a route marker.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_riverside_water_edge' }],
      },
    ],
    randomEvents: [
      {
        id: 'event_river_surface_ripple',
        position: [-8, 1, -2],
        radius: 3,
        probability: 0.45,
        cooldownFlag: 'event_river_surface_ripple_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_river_surface_ripple_fired' },
        label: 'Stream Ripple Zone',
      },
    ],
    gates: [
      { targetAreaId: 'area_campus_garden', label: 'Campus Garden', position: [0, 2, 16] },
      { targetAreaId: 'area_bamboo_slope', label: 'Bamboo Slope', position: [0, 2, -18] },
    ],
  },

  // ── Bamboo Slope ────────────────────────────────────────────────────────
  {
    areaId: 'area_bamboo_slope',
    floorColor: '#314b2b',
    roads: [
      { id: 'road_bamboo_slope_main', position: [0, 0.05, 0], length: 32, width: 3.2, orientation: 'z', color: '#57534e' },
      { id: 'road_bamboo_slope_steps', position: [0, 0.09, -5], length: 16, width: 2.4, orientation: 'z', color: '#78716c' },
      { id: 'road_bamboo_side_cut', position: [-7, 0.05, 2], length: 12, width: 2.2, orientation: 'z', color: '#3f3f2f' },
    ],
    yokai: [
      { yokaiId: 'yokai_chalk_dustling_placeholder', name: 'Chalk Dustling', position: [-6, 0.5, -4], color: '#f8fafc' },
      { yokaiId: 'yokai_shadow_moth_placeholder', name: 'Shadow Moth', position: [6, 0.5, -8], color: '#c084fc' },
    ],
    encounters: [
      { enemyId: 'yokai_shadow_moth_placeholder', position: [0, 1, -10], label: 'Bamboo Shadow Moth [E]' },
    ],
    decorations: [
      { id: 'deco_bamboo_l_1', type: 'tree', position: [-13, 0, 12], color: '#65a30d', scale: 1.7 },
      { id: 'deco_bamboo_l_2', type: 'tree', position: [-13, 0, 4], color: '#84cc16', scale: 1.6 },
      { id: 'deco_bamboo_l_3', type: 'tree', position: [-13, 0, -4], color: '#65a30d', scale: 1.7 },
      { id: 'deco_bamboo_l_4', type: 'tree', position: [-13, 0, -12], color: '#84cc16', scale: 1.6 },
      { id: 'deco_bamboo_r_1', type: 'tree', position: [13, 0, 12], color: '#84cc16', scale: 1.6 },
      { id: 'deco_bamboo_r_2', type: 'tree', position: [13, 0, 4], color: '#65a30d', scale: 1.7 },
      { id: 'deco_bamboo_r_3', type: 'tree', position: [13, 0, -4], color: '#84cc16', scale: 1.6 },
      { id: 'deco_bamboo_r_4', type: 'tree', position: [13, 0, -12], color: '#65a30d', scale: 1.7 },
      { id: 'deco_bamboo_stump_1', type: 'stump', position: [-6, 0, 7], color: '#78350f', scale: 0.85 },
      { id: 'deco_bamboo_stump_2', type: 'stump', position: [6, 0, -2], color: '#92400e', scale: 0.9 },
      { id: 'deco_bamboo_grass_1', type: 'grass_patch', position: [-4, 0, -10], color: '#65a30d', scale: 1.35 },
      { id: 'deco_bamboo_grass_2', type: 'grass_patch', position: [4, 0, 8], color: '#84cc16', scale: 1.25 },
      { id: 'deco_bamboo_marker_forest', type: 'trail_marker', position: [2, 0, -14], color: '#365314', label: 'Forest' },
      { id: 'deco_bamboo_marker_water', type: 'trail_marker', position: [-2, 0, 13], color: '#0369a1', label: 'Stream' },
    ],
    explorationPoints: [
      {
        id: 'explored_bamboo_wind_chime',
        label: 'Listen to Bamboo Chime',
        position: [-6, 1, 7],
        discoveryText: 'A handmade chime hangs between the bamboo. It rings even when the air is still.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_bamboo_wind_chime' }],
      },
    ],
    randomEvents: [
      {
        id: 'event_bamboo_slope_rustle',
        position: [0, 1, -6],
        radius: 3,
        probability: 0.5,
        cooldownFlag: 'event_bamboo_slope_rustle_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_bamboo_slope_rustle_fired' },
        label: 'Bamboo Rustle Zone',
      },
    ],
    gates: [
      { targetAreaId: 'area_riverside_walk', label: 'Riverside Walk', position: [0, 2, 16] },
      { targetAreaId: 'area_deep_forest_trail', label: 'Deep Forest Trail', position: [0, 2, -18] },
    ],
  },

  // ── Ancient Grove ────────────────────────────────────────────────────────
  {
    areaId: 'area_ancient_grove',
    floorColor: '#1f2a14',
    buildings: [
      { position: [0, 1.5, -2], color: '#3f2f1f' },
    ],
    roads: [
      { id: 'road_grove_entry', position: [0, 0.05, 10], length: 16, width: 4, orientation: 'z', color: '#3f3f2f' },
      { id: 'road_grove_ring_ns', position: [0, 0.05, 0], length: 18, width: 2.4, orientation: 'z', color: '#2f3a24' },
      { id: 'road_grove_ring_ew', position: [0, 0.05, 0], length: 18, width: 2.4, orientation: 'x', color: '#2f3a24' },
    ],
    yokai: [
      { yokaiId: 'yokai_root_murmur_placeholder', name: 'Root Murmur', position: [-5, 0.5, 2], color: '#a3e635' },
      { yokaiId: 'yokai_bell_leaf_placeholder', name: 'Bell Leaf', position: [5, 0.5, 2], color: '#86efac' },
    ],
    bossEncounters: [
      { bossEncounterId: 'boss_forest_stump_sentinel', position: [0, 1.2, -5] },
    ],
    decorations: [
      { id: 'deco_grove_center_stump', type: 'rock', position: [0, 0.4, -2], color: '#3f2f1f', scale: 2.6 },
      { id: 'deco_grove_pillar_1', type: 'pillar', position: [-8, 2, -6], color: '#78716c', scale: 1.1 },
      { id: 'deco_grove_pillar_2', type: 'pillar', position: [8, 2, -6], color: '#57534e', scale: 1.1 },
      { id: 'deco_grove_tree_1', type: 'tree', position: [-10, 0, 10], color: '#14532d', scale: 1.7 },
      { id: 'deco_grove_tree_2', type: 'tree', position: [10, 0, 10], color: '#166534', scale: 1.7 },
      { id: 'deco_grove_tree_3', type: 'tree', position: [-11, 0, -8], color: '#14532d', scale: 1.8 },
      { id: 'deco_grove_tree_4', type: 'tree', position: [11, 0, -8], color: '#166534', scale: 1.8 },
      { id: 'deco_grove_stone_1', type: 'rock', position: [-6, 0.2, -4], color: '#57534e', scale: 1.3 },
      { id: 'deco_grove_stone_2', type: 'rock', position: [6, 0.2, -4], color: '#78716c', scale: 1.3 },
      { id: 'deco_grove_lantern_1', type: 'lantern', position: [-4, 0, 6], color: '#fde68a' },
      { id: 'deco_grove_lantern_2', type: 'lantern', position: [4, 0, 6], color: '#fde68a' },
      { id: 'deco_grove_stump_1', type: 'stump', position: [-3, 0, -8], color: '#78350f', scale: 1.15 },
      { id: 'deco_grove_stump_2', type: 'stump', position: [3, 0, -8], color: '#92400e', scale: 1.0 },
      { id: 'deco_grove_grass_1', type: 'grass_patch', position: [-12, 0, 0], color: '#4d7c0f', scale: 1.8 },
      { id: 'deco_grove_grass_2', type: 'grass_patch', position: [12, 0, 0], color: '#3f6212', scale: 1.8 },
    ],
    explorationPoints: [
      {
        id: 'explored_ancient_grove_tree_ring',
        label: 'Inspect Tree Ring',
        position: [0, 1, -2],
        discoveryText: 'The central stump is older than the campus. The rings are not circular; they spiral inward toward a black mark at the core.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_ancient_grove_tree_ring' }],
      },
      {
        id: 'explored_ancient_grove_hidden_seal',
        label: 'Search Under Stone',
        position: [-8, 0.5, -6],
        discoveryText: 'Beneath the mossy pillar, you find a small, ceramic shard with a fox-tail pattern. It pulses with a warm, comforting light.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_ancient_grove_hidden_seal' },
          { type: 'addItem', itemId: 'item_spirit_essence' },
        ],
      },
    ],
    randomEvents: [
      {
        id: 'event_grove_low_hum',
        position: [0, 1, 0],
        radius: 4,
        probability: 0.65,
        cooldownFlag: 'event_grove_low_hum_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_grove_low_hum_fired' },
        label: 'Low Hum Zone',
      },
    ],
    gates: [
      { targetAreaId: 'area_deep_forest_trail', label: 'Deep Forest Trail', position: [0, 2, 16] },
    ],
  },

  // ── Wild Meadow ─────────────────────────────────────────────────────────
  {
    areaId: 'area_wild_meadow',
    floorColor: '#566f35',
    roads: [
      { id: 'road_meadow_main', position: [0, 0.05, 0], length: 40, width: 3.2, orientation: 'z', color: '#6b5f3d' },
      { id: 'road_meadow_cross', position: [0, 0.05, 3], length: 30, width: 2.5, orientation: 'x', color: '#6b5f3d' },
    ],
    decorations: [
      { id: 'deco_meadow_grass_1', type: 'grass_patch', position: [-10, 0, 8], color: '#84cc16', scale: 1.8 },
      { id: 'deco_meadow_grass_2', type: 'grass_patch', position: [9, 0, -7], color: '#65a30d', scale: 1.7 },
      { id: 'deco_meadow_flower_1', type: 'flower_patch', position: [-5, 0, -8], color: '#f472b6', scale: 1.4 },
      { id: 'deco_meadow_flower_2', type: 'flower_patch', position: [6, 0, 7], color: '#facc15', scale: 1.4 },
      { id: 'deco_meadow_tree_1', type: 'tree', position: [-15, 0, 12], color: '#166534', scale: 1.35 },
      { id: 'deco_meadow_tree_2', type: 'tree', position: [15, 0, -12], color: '#15803d', scale: 1.25 },
      { id: 'deco_meadow_marker_farm', type: 'trail_marker', position: [12, 0, 3], color: '#854d0e', label: 'Farm' },
      { id: 'deco_meadow_marker_hill', type: 'trail_marker', position: [-12, 0, 3], color: '#57534e', label: 'Hill' },
    ],
    explorationPoints: [
      {
        id: 'explored_wild_meadow_grass_ring',
        label: 'Inspect Grass Ring',
        position: [-6, 1, 5],
        discoveryText: 'The grass bends in a perfect circle. Small footprints leave the ring toward the farmland path.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_wild_meadow_grass_ring' }],
      },
      {
        id: 'explored_wild_meadow_flowers',
        label: 'Search Wildflowers',
        position: [6, 0.5, 7],
        discoveryText: 'A patch of yellow flowers grows thicker here. Hidden at their base is a shiny glass marble.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_wild_meadow_flowers' },
          { type: 'addItem', itemId: 'item_glass_marble' },
        ],
      },
    ],
    randomEvents: [
      {
        id: 'event_meadow_tall_grass',
        position: [5, 1, -5],
        radius: 3.4,
        probability: 0.45,
        cooldownFlag: 'event_meadow_tall_grass_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_meadow_tall_grass_fired' },
        label: 'Tall Grass Movement',
      },
      {
        id: 'event_meadow_rustle',
        position: [-10, 1, 10],
        radius: 4,
        probability: 0.4,
        cooldownFlag: 'event_meadow_rustle_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_meadow_rustle_fired' },
        label: 'Meadow Rustle',
      },
    ],
    gates: [
      { targetAreaId: 'area_observation_hill', label: 'Observation Hill', position: [0, 2, 18] },
      { targetAreaId: 'area_farmland_path', label: 'Farmland Path', position: [18, 2, 0] },
      { targetAreaId: 'area_small_hill', label: 'Small Hill', position: [-18, 2, 0] },
    ],
  },

  // ── Farmland Path ───────────────────────────────────────────────────────
  {
    areaId: 'area_farmland_path',
    floorColor: '#5f6f2f',
    roads: [
      { id: 'road_farm_path_main', position: [0, 0.05, 0], length: 38, width: 3, orientation: 'z', color: '#7c5f35' },
      { id: 'road_farm_service', position: [8, 0.05, 0], length: 26, width: 2.4, orientation: 'z', color: '#6b4f2a' },
    ],
    decorations: [
      { id: 'deco_farm_row_1', type: 'field_row', position: [-9, 0, 7], color: '#854d0e', scale: 1.5 },
      { id: 'deco_farm_row_2', type: 'field_row', position: [-9, 0, -5], color: '#a16207', scale: 1.5 },
      { id: 'deco_farm_row_3', type: 'field_row', position: [12, 0, 6], color: '#854d0e', scale: 1.4 },
      { id: 'deco_farm_row_4', type: 'field_row', position: [12, 0, -7], color: '#a16207', scale: 1.4 },
      { id: 'deco_farm_water_1', type: 'water_patch', position: [5, 0, -9], color: '#0284c7', scale: 1.2 },
      { id: 'deco_farm_fence_1', type: 'fence', position: [-14, 0.3, 0], color: '#92400e', scale: 1.5 },
      { id: 'deco_farm_fence_2', type: 'fence', position: [14, 0.3, 0], color: '#92400e', scale: 1.5 },
      { id: 'deco_farm_sign_residential', type: 'trail_marker', position: [2, 0, -14], color: '#1e40af', label: 'Town' },
    ],
    yokai: [
      { yokaiId: 'yokai_petal_skimmer_placeholder', name: 'Petal Skimmer', position: [-6, 0.5, 4], color: '#f472b6' },
    ],
    encounters: [
      { enemyId: 'yokai_root_murmur_placeholder', position: [8, 1, -6], label: 'Irrigation Root Murmur [E]' },
    ],
    explorationPoints: [
      {
        id: 'explored_farm_irrigation_gate',
        label: 'Check Irrigation Gate',
        position: [5, 1, -9],
        discoveryText: 'A small irrigation gate clicks in rhythm. The water line points toward the neighborhood.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_farm_irrigation_gate' },
          { type: 'addItem', itemId: 'item_field_herb_bundle' },
        ],
      },
      {
        id: 'explored_farm_crop_rows',
        label: 'Inspect Crop Rows',
        position: [-9, 1, 7],
        discoveryText: 'The crop rows are raised above the path, with narrow walking channels between them. A small herb bundle was left near a marker stake.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_farm_crop_rows' },
          { type: 'addItem', itemId: 'item_field_herb_bundle' },
        ],
      },
    ],
    randomEvents: [
      {
        id: 'event_farm_scarecrow_turn',
        position: [-11, 1, -6],
        radius: 3.1,
        probability: 0.45,
        cooldownFlag: 'event_farm_scarecrow_turn_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_farm_scarecrow_turn_fired' },
        label: 'Scarecrow Watch',
      },
    ],
    gates: [
      { targetAreaId: 'area_wild_meadow', label: 'Wild Meadow', position: [0, 2, 18] },
      { targetAreaId: 'area_residential_lane', label: 'Residential Lane', position: [0, 2, -18] },
    ],
  },

  // ── Small Hill ──────────────────────────────────────────────────────────
  {
    areaId: 'area_small_hill',
    floorColor: '#4b5f35',
    roads: [
      { id: 'road_small_hill_switchback', position: [0, 0.05, 0], length: 36, width: 3, orientation: 'z', color: '#57534e' },
      { id: 'road_small_hill_side', position: [-7, 0.05, 2], length: 18, width: 2.2, orientation: 'x', color: '#625d4a' },
    ],
    decorations: [
      { id: 'deco_small_hill_ridge_1', type: 'mountain_ridge', position: [-10, 0, -8], color: '#57534e', scale: 1.1 },
      { id: 'deco_small_hill_ridge_2', type: 'mountain_ridge', position: [11, 0, 9], color: '#71717a', scale: 0.9 },
      { id: 'deco_small_hill_rock_1', type: 'rock', position: [6, 0.2, -6], color: '#78716c', scale: 1.5 },
      { id: 'deco_small_hill_tree_1', type: 'tree', position: [-14, 0, 10], color: '#365314', scale: 1.25 },
      { id: 'deco_small_hill_tree_2', type: 'tree', position: [14, 0, -10], color: '#3f6212', scale: 1.15 },
      { id: 'deco_small_hill_marker_mountain', type: 'trail_marker', position: [0, 0, -14], color: '#52525b', label: 'Ridge' },
    ],
    randomEvents: [
      {
        id: 'event_small_hill_stone_shift',
        position: [6, 1, -6],
        radius: 3,
        probability: 0.35,
        cooldownFlag: 'event_small_hill_stone_shift_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_small_hill_stone_shift_fired' },
        label: 'Stone Shift',
      },
    ],
    gates: [
      { targetAreaId: 'area_observation_hill', label: 'Observation Hill', position: [0, 2, 18] },
      { targetAreaId: 'area_wild_meadow', label: 'Wild Meadow', position: [18, 2, 0] },
      { targetAreaId: 'area_mountain_foot', label: 'Mountain Foot', position: [0, 2, -18] },
    ],
  },

  // ── Mountain Foot ───────────────────────────────────────────────────────
  {
    areaId: 'area_mountain_foot',
    floorColor: '#3f4d35',
    roads: [
      { id: 'road_mountain_foot_main', position: [0, 0.05, 0], length: 42, width: 3, orientation: 'z', color: '#52525b' },
      { id: 'road_mountain_foot_cross', position: [0, 0.05, -8], length: 20, width: 2.2, orientation: 'x', color: '#57534e' },
    ],
    encounters: [
      { enemyId: 'yokai_shadow_moth_placeholder', position: [0, 1, -9], label: 'Mountain Shadow Moth [E]' },
    ],
    decorations: [
      { id: 'deco_mountain_foot_ridge_1', type: 'mountain_ridge', position: [-12, 0, -8], color: '#52525b', scale: 1.5 },
      { id: 'deco_mountain_foot_ridge_2', type: 'mountain_ridge', position: [13, 0, -4], color: '#71717a', scale: 1.35 },
      { id: 'deco_mountain_foot_ridge_3', type: 'mountain_ridge', position: [-13, 0, 10], color: '#57534e', scale: 1.2 },
      { id: 'deco_mountain_foot_rock_1', type: 'rock', position: [7, 0.2, 7], color: '#78716c', scale: 1.4 },
      { id: 'deco_mountain_foot_stump_1', type: 'stump', position: [-6, 0, 5], color: '#78350f', scale: 1.0 },
      { id: 'deco_mountain_foot_marker_pass', type: 'trail_marker', position: [0, 0, -15], color: '#52525b', label: 'Pass' },
    ],
    explorationPoints: [
      {
        id: 'explored_mountain_foot_switchback',
        label: 'Study Switchback Marker',
        position: [0, 1, -12],
        discoveryText: 'A painted marker shows three routes crossing above. The highest one points toward the sea.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_mountain_foot_switchback' },
          { type: 'addItem', itemId: 'item_mountain_stone_shard' },
        ],
      },
      {
        id: 'explored_mountain_foot_cave_mouth',
        label: 'Check Cave Mouth',
        position: [-10, 1, -8],
        discoveryText: 'A shallow cave cuts into the lower ridge. The air is cooler inside, and broken stones scatter across the entrance.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_mountain_foot_cave_mouth' },
          { type: 'addItem', itemId: 'item_mountain_stone_shard' },
        ],
      },
    ],
    randomEvents: [
      {
        id: 'event_mountain_loose_rocks',
        position: [8, 1, 6],
        radius: 3.2,
        probability: 0.55,
        cooldownFlag: 'event_mountain_loose_rocks_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_mountain_loose_rocks_fired' },
        label: 'Loose Rocks',
      },
    ],
    gates: [
      { targetAreaId: 'area_small_hill', label: 'Small Hill', position: [0, 2, 18] },
      { targetAreaId: 'area_high_mountain_pass', label: 'High Mountain Pass', position: [0, 2, -18] },
    ],
  },

  // ── High Mountain Pass ──────────────────────────────────────────────────
  {
    areaId: 'area_high_mountain_pass',
    floorColor: '#474a43',
    roads: [
      { id: 'road_high_pass_main', position: [0, 0.05, 0], length: 44, width: 2.8, orientation: 'z', color: '#4b5563' },
      { id: 'road_high_pass_ridge_line', position: [0, 0.06, -4], length: 26, width: 2, orientation: 'x', color: '#52525b' },
    ],
    decorations: [
      { id: 'deco_high_pass_ridge_1', type: 'mountain_ridge', position: [-13, 0, -10], color: '#3f3f46', scale: 1.8 },
      { id: 'deco_high_pass_ridge_2', type: 'mountain_ridge', position: [13, 0, -8], color: '#52525b', scale: 1.65 },
      { id: 'deco_high_pass_ridge_3', type: 'mountain_ridge', position: [-11, 0, 9], color: '#71717a', scale: 1.35 },
      { id: 'deco_high_pass_sign', type: 'sign', position: [0, 1, -12], color: '#334155', label: 'Sea View Pass' },
      { id: 'deco_high_pass_lamp', type: 'street_lamp', position: [6, 0, -8], color: '#fef08a', scale: 0.65 },
      { id: 'deco_high_pass_rock_1', type: 'rock', position: [-8, 0.2, 5], color: '#57534e', scale: 1.4 },
      { id: 'deco_high_pass_torii_1', type: 'torii', position: [12, 0, 8], color: '#dc2626', scale: 0.8 },
    ],
    encounters: [
      { enemyId: 'yokai_moss_pebble_placeholder', position: [-6, 1, -8], label: 'Ridge Moss Pebble [E]' },
    ],
    explorationPoints: [
      {
        id: 'explored_high_pass_sea_view',
        label: 'Look Toward Coast',
        position: [0, 1, -11],
        discoveryText: 'The coastline is visible far below: road, shops, beach, harbor, and a small offshore route.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_high_pass_sea_view' },
          { type: 'addItem', itemId: 'item_mountain_stone_shard' },
        ],
      },
      {
        id: 'explored_high_pass_ancient_pillar',
        label: 'Investigate Ancient Stone',
        position: [12, 1, 8],
        discoveryText: 'A weathered stone pillar stands near the torii gate. Faint inscriptions hint at a mountain protector.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_high_pass_ancient_pillar' },
          { type: 'addItem', itemId: 'item_old_scroll' },
        ],
      },
    ],
    randomEvents: [
      {
        id: 'event_high_pass_gust',
        position: [6, 1, -8],
        radius: 3.4,
        probability: 0.5,
        cooldownFlag: 'event_high_pass_gust_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_high_pass_gust_fired' },
        label: 'Cold Ridge Gust',
      },
    ],
    gates: [
      { targetAreaId: 'area_mountain_foot', label: 'Mountain Foot', position: [0, 2, 18] },
    ],
  },

  // ── Residential Lane ────────────────────────────────────────────────────
  {
    areaId: 'area_residential_lane',
    floorColor: '#66725a',
    roads: [
      { id: 'road_residential_main', position: [0, 0.05, 0], length: 36, width: 5, orientation: 'z', color: '#475569' },
      { id: 'road_residential_side', position: [0, 0.05, 5], length: 26, width: 3.2, orientation: 'x', color: '#475569' },
    ],
    decorations: [
      { id: 'deco_residential_house_1', type: 'house', position: [-10, 0, 8], color: '#cbd5e1', scale: 1.1 },
      { id: 'deco_residential_house_2', type: 'house', position: [10, 0, 8], color: '#f1f5f9', scale: 1.0 },
      { id: 'deco_residential_house_3', type: 'house', position: [-11, 0, -8], color: '#d1d5db', scale: 1.0 },
      { id: 'deco_residential_house_4', type: 'house', position: [11, 0, -8], color: '#e5e7eb', scale: 1.05 },
      { id: 'deco_residential_lamp_1', type: 'street_lamp', position: [-4, 0, 9], color: '#fde68a', scale: 0.7 },
      { id: 'deco_residential_lamp_2', type: 'street_lamp', position: [4, 0, -9], color: '#fde68a', scale: 0.7 },
      { id: 'deco_residential_sign', type: 'trail_marker', position: [0, 0, -13], color: '#1e40af', label: 'Shops' },
      { id: 'deco_residential_notice_board', type: 'sign', position: [-2, 0, 11], color: '#7c2d12', label: 'Notices', scale: 0.8 },
    ],
    yokai: [
      { yokaiId: 'yokai_gate_rattle_placeholder', name: 'Gate Rattle', position: [5, 0.5, 4], color: '#fb7185' },
    ],
    explorationPoints: [
      {
        id: 'explored_residential_mailbox_row',
        label: 'Check Mailbox Row',
        position: [-6, 1, 8],
        discoveryText: 'Several mailboxes carry tiny chalk marks. They repeat the same symbol seen near campus.',
        onDiscoverEffects: [{ type: 'setWorldFlag', flag: 'explored_residential_mailbox_row' }],
      },
      {
        id: 'explored_residential_notice_board',
        label: 'Read Neighborhood Notice Board',
        position: [-2, 1, 11],
        discoveryText: 'A notice warns about strange shadows appearing after dusk. A handwritten note mentions the old classroom block.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_residential_notice_board' },
          { type: 'addItem', itemId: 'item_scrap_of_paper' },
        ],
      },
    ],
    randomEvents: [
      {
        id: 'event_residential_cat_meow',
        position: [-10, 1, 0],
        radius: 4,
        probability: 0.3,
        cooldownFlag: 'event_residential_cat_meow_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_residential_cat_meow_fired' },
        label: 'Faint Meowing',
      },
    ],
    gates: [
      { targetAreaId: 'area_farmland_path', label: 'Farmland Path', position: [0, 2, 18] },
      { targetAreaId: 'area_commercial_block', label: 'Commercial Block', position: [0, 2, -18] },
    ],
  },

  // ── Commercial Block ────────────────────────────────────────────────────
  {
    areaId: 'area_commercial_block',
    floorColor: '#5b6472',
    roads: [
      { id: 'road_commercial_main', position: [0, 0.05, 0], length: 38, width: 6, orientation: 'z', color: '#334155' },
      { id: 'road_commercial_cross', position: [0, 0.05, 0], length: 30, width: 4, orientation: 'x', color: '#334155' },
    ],
    decorations: [
      { id: 'deco_commercial_shop_1', type: 'shopfront', position: [-11, 0, 8], color: '#475569', label: 'Market', scale: 1.05 },
      { id: 'deco_commercial_shop_2', type: 'shopfront', position: [11, 0, 8], color: '#52525b', label: 'Cafe', scale: 1.05 },
      { id: 'deco_commercial_shop_3', type: 'shopfront', position: [-11, 0, -8], color: '#64748b', label: 'Tools', scale: 1.0 },
      { id: 'deco_commercial_shop_4', type: 'shopfront', position: [11, 0, -8], color: '#475569', label: 'Snacks', scale: 1.0 },
      { id: 'deco_commercial_lamp_1', type: 'street_lamp', position: [-4, 0, 10], color: '#fde68a', scale: 0.75 },
      { id: 'deco_commercial_lamp_2', type: 'street_lamp', position: [4, 0, -10], color: '#fde68a', scale: 0.75 },
      { id: 'deco_commercial_crate_1', type: 'crate', position: [-7, 0.3, -4], color: '#92400e' },
      { id: 'deco_commercial_sign_road', type: 'highway_sign', position: [0, 0, -13], color: '#166534', label: 'Coast Road', scale: 0.75 },
    ],
    encounters: [
      { enemyId: 'yokai_receipt_sprite_placeholder', position: [0, 1, -6], label: 'Hostile Receipt Sprite [E]' },
    ],
    gates: [
      { targetAreaId: 'area_residential_lane', label: 'Residential Lane', position: [0, 2, 18] },
      { targetAreaId: 'area_roadside_district', label: 'Roadside District', position: [0, 2, -18] },
    ],
  },

  // ── Roadside District ───────────────────────────────────────────────────
  {
    areaId: 'area_roadside_district',
    floorColor: '#59616a',
    roads: [
      { id: 'road_roadside_main', position: [0, 0.05, 0], length: 44, width: 7, orientation: 'z', color: '#1f2937' },
      { id: 'road_roadside_coast', position: [8, 0.05, 0], length: 34, width: 4, orientation: 'x', color: '#334155' },
    ],
    decorations: [
      { id: 'deco_roadside_lane', type: 'highway_lane', position: [0, 0, -3], color: '#18181b', scale: 0.75 },
      { id: 'deco_roadside_guardrail_l', type: 'guardrail', position: [-6, 0, -7], color: '#cbd5e1', scale: 1.0 },
      { id: 'deco_roadside_guardrail_r', type: 'guardrail', position: [6, 0, -7], color: '#cbd5e1', scale: 1.0 },
      { id: 'deco_roadside_sign_highway', type: 'highway_sign', position: [-8, 0, -11], color: '#166534', label: 'Highway', scale: 0.8 },
      { id: 'deco_roadside_sign_beach', type: 'highway_sign', position: [8, 0, 8], color: '#0ea5e9', label: 'Beach', scale: 0.8 },
      { id: 'deco_roadside_lamp_1', type: 'street_lamp', position: [-10, 0, 3], color: '#fde68a', scale: 0.75 },
      { id: 'deco_roadside_lamp_2', type: 'street_lamp', position: [10, 0, -3], color: '#fde68a', scale: 0.75 },
    ],
    explorationPoints: [
      {
        id: 'explored_roadside_blocked_lane',
        label: 'Inspect Blocked Lane',
        position: [-8, 1, -11],
        discoveryText: 'A service cone and old flare mark a blocked lane. The road surface dips toward the coast road.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_roadside_blocked_lane' },
          { type: 'addItem', itemId: 'item_roadside_flare' },
        ],
      },
      {
        id: 'explored_roadside_vending_check',
        label: 'Check Empty Vending Machine',
        position: [-10, 1, 3],
        discoveryText: 'The machine is dented and empty. You find a discarded lottery ticket stuck in the coin slot.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_roadside_vending_check' },
          { type: 'addItem', itemId: 'item_old_ticket' },
        ],
      },
    ],
    encounters: [
      { enemyId: 'yokai_highway_shade_placeholder', position: [0, 1, -5], label: 'Highway Shade [E]' },
    ],
    randomEvents: [
      {
        id: 'event_roadside_warning_blink',
        position: [-8, 1, -11],
        radius: 3,
        probability: 0.5,
        cooldownFlag: 'event_roadside_warning_blink_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_roadside_warning_blink_fired' },
        label: 'Warning Light Blink',
      },
    ],
    gates: [
      { targetAreaId: 'area_commercial_block', label: 'Commercial Block', position: [0, 2, 18] },
      { targetAreaId: 'area_highway_interchange', label: 'Highway Interchange', position: [0, 2, -18] },
      { targetAreaId: 'area_beachfront', label: 'Beachfront', position: [18, 2, 0] },
    ],
  },

  // ── Highway Interchange ─────────────────────────────────────────────────
  {
    areaId: 'area_highway_interchange',
    floorColor: '#4b5563',
    roads: [
      { id: 'road_highway_main', position: [0, 0.05, 0], length: 48, width: 10, orientation: 'z', color: '#111827' },
      { id: 'road_highway_ramp', position: [8, 0.05, 4], length: 30, width: 5, orientation: 'x', color: '#1f2937' },
    ],
    decorations: [
      { id: 'deco_highway_lane_1', type: 'highway_lane', position: [0, 0, 0], color: '#111827', scale: 1.0 },
      { id: 'deco_highway_guardrail_l_1', type: 'guardrail', position: [-8, 0, -8], color: '#d1d5db', scale: 1.4 },
      { id: 'deco_highway_guardrail_l_2', type: 'guardrail', position: [-8, 0, 8], color: '#d1d5db', scale: 1.4 },
      { id: 'deco_highway_guardrail_r_1', type: 'guardrail', position: [8, 0, -8], color: '#d1d5db', scale: 1.4 },
      { id: 'deco_highway_guardrail_r_2', type: 'guardrail', position: [8, 0, 8], color: '#d1d5db', scale: 1.4 },
      { id: 'deco_highway_sign_1', type: 'highway_sign', position: [-5, 0, -13], color: '#166534', label: 'Town Exit', scale: 1.0 },
      { id: 'deco_highway_lamp_1', type: 'street_lamp', position: [-12, 0, -8], color: '#fde68a', scale: 0.85 },
      { id: 'deco_highway_lamp_2', type: 'street_lamp', position: [12, 0, 8], color: '#fde68a', scale: 0.85 },
    ],
    encounters: [
      { enemyId: 'yokai_gate_lurker_placeholder', position: [0, 1, -12], label: 'Highway Gate Lurker [E]' },
    ],
    explorationPoints: [
      {
        id: 'explored_highway_service_marker',
        label: 'Read Service Marker',
        position: [-5, 1, -13],
        discoveryText: 'The service marker lists town, coast, and mountain routes. Someone scratched a hidden trail symbol into the post.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_highway_service_marker' },
          { type: 'addItem', itemId: 'item_roadside_flare' },
        ],
      },
    ],
    randomEvents: [
      {
        id: 'event_highway_night_warning',
        position: [0, 1, -15],
        radius: 3.5,
        probability: 0.5,
        cooldownFlag: 'event_highway_night_warning_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_highway_night_warning_fired' },
        label: 'Highway Warning Zone',
      },
    ],
    gates: [
      { targetAreaId: 'area_roadside_district', label: 'Roadside District', position: [0, 2, 18] },
      { targetAreaId: 'area_airport_district', label: 'Airport District', position: [0, 2, -18] },
    ],
  },

  // ── Beachfront ──────────────────────────────────────────────────────────
  {
    areaId: 'area_beachfront',
    floorColor: '#8aa07a',
    roads: [
      { id: 'road_beachfront_coast', position: [0, 0.05, 0], length: 38, width: 4.5, orientation: 'z', color: '#475569' },
      { id: 'road_beachfront_sand_path', position: [8, 0.05, 0], length: 28, width: 3, orientation: 'x', color: '#d6b26d' },
    ],
    decorations: [
      { id: 'deco_beachfront_sand_1', type: 'sand_patch', position: [10, 0, 8], color: '#e6c27a', scale: 2.0 },
      { id: 'deco_beachfront_sand_2', type: 'sand_patch', position: [12, 0, -8], color: '#f3d19c', scale: 1.8 },
      { id: 'deco_beachfront_water_1', type: 'water_patch', position: [15, 0, 1], color: '#0ea5e9', scale: 2.4 },
      { id: 'deco_beachfront_grass_1', type: 'grass_patch', position: [-10, 0, 6], color: '#65a30d', scale: 1.2 },
      { id: 'deco_beachfront_sign', type: 'highway_sign', position: [-6, 0, -11], color: '#0ea5e9', label: 'Beach', scale: 0.8 },
      { id: 'deco_beachfront_guardrail', type: 'guardrail', position: [-8, 0, 8], color: '#cbd5e1', scale: 1.1 },
      { id: 'deco_beachfront_driftwood_1', type: 'stump', position: [14, 0, -3], color: '#a16207', rotation: [0.2, 1.1, 0] as [number, number, number], scale: 0.9 },
      { id: 'deco_beachfront_reef_1', type: 'rock', position: [18, 0, 4], color: '#78716c', scale: 1.4 },
    ],
    encounters: [
      { enemyId: 'yokai_puddle_peeper_placeholder', position: [14, 1, 2], label: 'Coastal Puddle Peeper [E]' },
    ],
    explorationPoints: [
      {
        id: 'explored_beachfront_drift_bottle',
        label: 'Pick Up Drift Bottle',
        position: [10, 1, 8],
        discoveryText: 'A bottle half-buried in the sand contains a folded note. The seal points toward the harbor dock.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_beachfront_drift_bottle' },
          { type: 'addItem', itemId: 'item_drift_bottle_note' },
        ],
      },
      {
        id: 'explored_beachfront_sand_search',
        label: 'Search Wet Sand',
        position: [15, 0.5, 3],
        discoveryText: 'Digging through the wet sand, you find a small, peculiar coin with a hole in the middle.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_beachfront_sand_search' },
          { type: 'addItem', itemId: 'item_lucky_coin' },
        ],
      },
    ],
    randomEvents: [
      {
        id: 'event_beachfront_wave_glint',
        position: [14, 1, 2],
        radius: 3.2,
        probability: 0.5,
        cooldownFlag: 'event_beachfront_wave_glint_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_beachfront_wave_glint_fired' },
        label: 'Wave Glint',
      },
      {
        id: 'event_beachfront_mist',
        position: [5, 1, 0],
        radius: 6,
        probability: 0.3,
        cooldownFlag: 'event_beachfront_mist_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_beachfront_mist_fired' },
        label: 'Ocean Mist',
      },
    ],
    gates: [
      { targetAreaId: 'area_roadside_district', label: 'Roadside District', position: [0, 2, 18] },
      { targetAreaId: 'area_sandy_beach', label: 'Sandy Beach', position: [18, 2, 0] },
    ],
  },

  // ── Sandy Beach ─────────────────────────────────────────────────────────
  {
    areaId: 'area_sandy_beach',
    floorColor: '#d6b26d',
    roads: [
      { id: 'road_sandy_beach_walk', position: [0, 0.05, 0], length: 40, width: 3, orientation: 'z', color: '#c99b52' },
      { id: 'road_sandy_beach_to_harbor', position: [7, 0.05, -5], length: 30, width: 2.8, orientation: 'x', color: '#b88746' },
    ],
    decorations: [
      { id: 'deco_sandy_beach_sand_1', type: 'sand_patch', position: [-8, 0, 8], color: '#f3d19c', scale: 2.2 },
      { id: 'deco_sandy_beach_sand_2', type: 'sand_patch', position: [8, 0, -8], color: '#e6c27a', scale: 2.1 },
      { id: 'deco_sandy_beach_water_1', type: 'water_patch', position: [14, 0, 6], color: '#0ea5e9', scale: 2.6 },
      { id: 'deco_sandy_beach_water_2', type: 'water_patch', position: [14, 0, -6], color: '#0284c7', scale: 2.3 },
      { id: 'deco_sandy_beach_rock_1', type: 'rock', position: [-11, 0.2, -7], color: '#a8a29e', scale: 1.1 },
      { id: 'deco_sandy_beach_boat_small', type: 'boat', position: [7, 0, -10], color: '#7c2d12', scale: 0.8 },
    ],
    yokai: [
      { yokaiId: 'yokai_puddle_peeper_placeholder', name: 'Puddle Peeper', position: [10, 0.5, 4], color: '#0ea5e9' },
    ],
    explorationPoints: [
      {
        id: 'explored_sandy_beach_tide_pool',
        label: 'Check Tide Pool',
        position: [12, 1, 5],
        discoveryText: 'A tide pool reflects the sky even when clouds pass overhead. Something small ripples under the surface.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_sandy_beach_tide_pool' },
          { type: 'addItem', itemId: 'item_smooth_shell' },
        ],
      },
      {
        id: 'explored_sandy_beach_shell_line',
        label: 'Gather Shell Line',
        position: [-8, 1, 8],
        discoveryText: 'A curved line of shells follows the dune edge. One shell is unusually smooth and cool.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_sandy_beach_shell_line' },
          { type: 'addItem', itemId: 'item_smooth_shell' },
        ],
      },
    ],
    randomEvents: [
      {
        id: 'event_sandy_beach_foam_tracks',
        position: [12, 1, 5],
        radius: 3,
        probability: 0.45,
        cooldownFlag: 'event_sandy_beach_foam_tracks_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_sandy_beach_foam_tracks_fired' },
        label: 'Foam Tracks',
      },
    ],
    gates: [
      { targetAreaId: 'area_beachfront', label: 'Beachfront', position: [0, 2, 18] },
      { targetAreaId: 'area_harbor_dock', label: 'Harbor Dock', position: [18, 2, 0] },
    ],
  },

  // ── Harbor Dock ─────────────────────────────────────────────────────────
  {
    areaId: 'area_harbor_dock',
    floorColor: '#506f73',
    roads: [
      { id: 'road_harbor_plank_main', position: [0, 0.05, 0], length: 36, width: 4, orientation: 'z', color: '#7c4a24' },
      { id: 'road_harbor_plank_side', position: [8, 0.05, -4], length: 28, width: 3, orientation: 'x', color: '#7c4a24' },
    ],
    decorations: [
      { id: 'deco_harbor_dock_1', type: 'dock', position: [4, 0, -6], color: '#92400e', scale: 1.2 },
      { id: 'deco_harbor_dock_2', type: 'dock', position: [12, 0, 4], color: '#78350f', scale: 1.0 },
      { id: 'deco_harbor_boat_1', type: 'boat', position: [12, 0, -7], color: '#1e40af', scale: 1.0 },
      { id: 'deco_harbor_boat_2', type: 'boat', position: [15, 0, 5], color: '#7c2d12', scale: 0.85 },
      { id: 'deco_harbor_water_1', type: 'water_patch', position: [14, 0, -1], color: '#0284c7', scale: 3.0 },
      { id: 'deco_harbor_crate_1', type: 'crate', position: [-6, 0.3, 4], color: '#92400e' },
      { id: 'deco_harbor_crate_2', type: 'crate', position: [-8, 0.3, -4], color: '#78350f' },
      { id: 'deco_harbor_sign', type: 'sign', position: [-4, 1, -11], color: '#0f766e', label: 'Dock 1' },
    ],
    encounters: [
      { enemyId: 'yokai_stream_tap_placeholder', position: [10, 1, -5], label: 'Dock Stream Tap [E]' },
    ],
    explorationPoints: [
      {
        id: 'explored_harbor_cargo_stack',
        label: 'Check Cargo Stack',
        position: [-7, 1, -4],
        discoveryText: 'The cargo stack is tagged by loading route. One rope tag has fallen loose beside the crate.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_harbor_cargo_stack' },
          { type: 'addItem', itemId: 'item_harbor_rope_tag' },
        ],
      },
      {
        id: 'explored_harbor_small_boat',
        label: 'Inspect Small Boat',
        position: [12, 1, -7],
        discoveryText: 'The boat hull is scratched from shallow rocks. A route tag is tied under the bow line.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_harbor_small_boat' },
          { type: 'addItem', itemId: 'item_harbor_rope_tag' },
        ],
      },
    ],
    randomEvents: [
      {
        id: 'event_harbor_rope_creak',
        position: [8, 1, -5],
        radius: 3,
        probability: 0.45,
        cooldownFlag: 'event_harbor_rope_creak_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_harbor_rope_creak_fired' },
        label: 'Rope Creak Zone',
      },
      {
        id: 'event_harbor_cargo_knock',
        position: [-7, 1, -4],
        radius: 3,
        probability: 0.45,
        cooldownFlag: 'event_harbor_cargo_knock_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_harbor_cargo_knock_fired' },
        label: 'Cargo Knock',
      },
    ],
    gates: [
      { targetAreaId: 'area_sandy_beach', label: 'Sandy Beach', position: [0, 2, 18] },
      { targetAreaId: 'area_offshore_water', label: 'Offshore Water', position: [18, 2, 0] },
      { targetAreaId: 'area_sea_platform', label: 'Sea Platform', position: [-18, 2, 0] },
    ],
  },

  // ── Offshore Water ──────────────────────────────────────────────────────
  {
    areaId: 'area_offshore_water',
    floorColor: '#0e7490',
    roads: [
      { id: 'road_offshore_route_main', position: [0, 0.05, 0], length: 44, width: 2.4, orientation: 'z', color: '#38bdf8' },
      { id: 'road_offshore_route_branch', position: [8, 0.05, -4], length: 26, width: 2.0, orientation: 'x', color: '#22d3ee' },
    ],
    decorations: [
      { id: 'deco_offshore_water_1', type: 'water_patch', position: [-8, 0, 8], color: '#0284c7', scale: 3.2 },
      { id: 'deco_offshore_water_2', type: 'water_patch', position: [8, 0, -8], color: '#0ea5e9', scale: 3.0 },
      { id: 'deco_offshore_water_3', type: 'water_patch', position: [13, 0, 7], color: '#0369a1', scale: 2.8 },
      { id: 'deco_offshore_boat_marker', type: 'boat', position: [0, 0, -8], color: '#f8fafc', scale: 0.9 },
      { id: 'deco_offshore_island_1', type: 'mountain_ridge', position: [-14, 0, -12], color: '#5f6f3a', scale: 0.9 },
      { id: 'deco_offshore_island_2', type: 'sand_patch', position: [-14, 0, -12], color: '#e6c27a', scale: 1.2 },
      { id: 'deco_offshore_sign', type: 'trail_marker', position: [-2, 0, 13], color: '#0f766e', label: 'Harbor' },
    ],
    yokai: [
      { yokaiId: 'yokai_stream_tap_placeholder', name: 'Stream Tap', position: [6, 0.5, -5], color: '#38bdf8' },
    ],
    explorationPoints: [
      {
        id: 'explored_offshore_marker_buoy',
        label: 'Inspect Route Buoy',
        position: [0, 1, -8],
        discoveryText: 'The buoy map marks a safe loop around shallow water. A tiny charm is tied under the rope.',
        onDiscoverEffects: [
          { type: 'setWorldFlag', flag: 'explored_offshore_marker_buoy' },
          { type: 'addItem', itemId: 'item_harbor_rope_tag' },
        ],
      },
    ],
    randomEvents: [
      {
        id: 'event_offshore_surface_shadow',
        position: [6, 1, -5],
        radius: 3.2,
        probability: 0.5,
        cooldownFlag: 'event_offshore_surface_shadow_fired',
        effectOnTrigger: { type: 'setWorldFlag', flag: 'event_offshore_surface_shadow_fired' },
        label: 'Surface Shadow',
      },
    ],
    gates: [
      { targetAreaId: 'area_harbor_dock', label: 'Harbor Dock', position: [0, 2, 18] },
    ],
  },

  // ── Phase 27: major travel locations (terrain comes from OutdoorZone) ──
  {
    areaId: 'area_airport_district',
    areaThemeId: 'airport',
    gates: [
      { targetAreaId: 'area_highway_interchange', label: 'Highway Interchange', position: [0, 2, 40] },
      { targetAreaId: 'area_sky_preview', label: 'Sky Boarding Gate', position: [0, 2, -42] },
    ],
  },
  {
    areaId: 'area_sky_preview',
    areaThemeId: 'sky',
    gates: [
      { targetAreaId: 'area_airport_district', label: 'Descend to Airport', position: [0, 2, 38] },
    ],
  },
  {
    areaId: 'area_sea_platform',
    areaThemeId: 'ocean',
    gates: [
      { targetAreaId: 'area_harbor_dock', label: 'Harbor Dock', position: [0, 2, 40] },
      { targetAreaId: 'area_offshore_water', label: 'Offshore Water', position: [-40, 2, 0] },
    ],
  },
];

export function getAreaContentDef(areaId: string): AreaContentDef | undefined {
  return AREA_CONTENT_DEFS.find((def) => def.areaId === areaId);
}
