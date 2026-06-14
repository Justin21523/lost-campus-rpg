# Architecture & Reusable Systems

A high-level map of this project's systems, written to make the **non-spirit world-building core**
reusable. It classifies each subsystem as **Reusable** (engine-generic), **Spirit-specific** (this
game's content/mechanics), or a **Seam** (coupling point between the two). This document is additive
documentation only — it changes no code.

A standalone, runnable extraction of the Reusable systems lives in the sibling project
**`../r3f-rpg-builder`** (see its `README.md` + `docs/MODULES.md`).

---

## Layer model

The app is two sibling layers under `App.tsx`, sharing **Zustand** stores (no middleware):

- **3D world** inside `<Canvas>` (React Three Fiber) — `Scene` → `Physics` (Rapier) → environment +
  player + camera.
- **HUD / panels** as React DOM siblings, positioned over the Canvas; hidden during encounters/dialogue.

Cross-store calls use `.getState()` directly (outside React) to avoid hook-call restrictions. See
`LLM_PROVIDER.md` for the canonical layer/store breakdown.

---

## Reusable core (extracted into `r3f-rpg-builder`)

### Asset auto-discovery 🟢 (the centerpiece)
`import.meta.glob` turns dropped files into usable assets with no manual registry:
- `game/world/textureLibrary.ts` — PBR texture sets (Poly Haven `_diff/_nor_gl/_arm/...` grouping).
- `game/world/gltfMaterial.ts` — whole-material GLBs.
- (kit) `data/modelLibrary.ts` — **replaces** the hand-maintained model registry: any `.glb` in
  `assets/models/**` auto-appears in the Edit Mode palette. (This game uses `data/spiritModelAssets.ts` +
  `sceneModelRegistry.ts`, which are hand-curated — the kit generalises this.)

### Environment / Terrain editor 🟢
The whole per-area environment override system: `stores/editorEnvironmentStore`,
`game/environment/resolveAreaEnvironment` + `environmentTheme` + `areaBiome`, and the ground stack —
`HeightfieldGround` (+ `heightfieldTerrain`, `terrainCodec`, `splatMaterial`, `useTerrainSplat`,
`TerrainWater`), `FlatPbrGround`, `PbrPatchLayer`, `ZoneFloor`, `EnvironmentBackdrop`,
`DynamicAmbience`/`worldAmbience`, `useGroundTextures`. Sky/fog/locked-time, 8-tool sculpting, multi-
material splat, water, LOD, drape-over PBR patches. Stores: `terrainBrushStore`, `terrainHistoryStore`,
`pbrPatchEditStore`, `graphicsSettingsStore`.

### Edit Mode core 🟢
`stores/sceneEditStore` + `game/edit/*` (`sceneEditMerge`, `EditablePlacement`/`EditableObject`/
`EditableScenery`, `CollidableGlb`, `SceneEditorGizmo`, `EditModeAmbience`) + `stores/modelStudioStore`.
F1 free-pan camera, transform gizmos, collision-shape picking, undo/redo, batch select. The in-app
"game builder."

### World / weather / character 🟢
`stores/worldClockStore` (real-time day/night + weather), `WeatherParticles`, `BiomeParticles`,
`worldStore` (area discovery), `playerStore`, `game/camera/FollowCamera`, a Rapier capsule player,
`gateLayout` + `ZoneGate` travel.

### Quest / dialogue / interaction 🟢 (generic skeleton)
`stores/interactionStore` + `game/interaction/Interactable`, `stores/dialogueStore` + `ui/DialogueBox` +
`game/dialogue` registry, `stores/questStore`, `stores/{inventory,flag,door,progression}Store`,
`game/evaluateCondition` + `executeEffect`. The **engine** is generic; the data and reward routing are
the seams below.

---

## Seams (where Reusable meets Spirit)

| Seam | In this game | In the kit |
|---|---|---|
| **Quest rewards** | `questStore.completeQuest` calls `grantExpToActiveParty`, `applyQuestSpiritRewards`, codex/friendship | one swappable `onQuestReward(reward)` hook (items + player exp + flags) via `setQuestRewardHandler` |
| **Dialogue conditions/effects** | unions include `codexDiscovered`/`hasSpirit`/`friendshipLevel`/`startBattle`/`startActivity` | only items/quests/doors/flags/player-level kinds |
| **Player** | gates on `encounterStore` (freezes in battle) | plain capsule, gated only on edit mode |
| **AreaRenderer** | renders spirit spawns, encounters, NPCs, exploration/rest points, road/decor | spirit-free: ground + set-pieces + travel gates + sample NPC/item/door placements |
| **InteractionHandler** | npc → LLM/quest-giver/codex, spirit capture, encounter, exploration, rest, editor triggers | npc dialogue, item pickup, key-gated doors, gate travel |
| **Model registry** | hand-curated `spiritModelAssets`/`sceneModelRegistry` | glob-based `modelLibrary` |

---

## Spirit-specific (not extracted)

Battle (`stores/battleStore`, `game/battle/*`, `BattleOverlay`), codex/roster/team/friendship/recruit/
evolution/level-up, spirit spawns (`spiritSpawnStore`, `EditableSpiritSpawnRenderer`), dispatch, activities/
mini-games (`activityStore`, `game/activity/*`), the campaign spine (`campaignStore`), LLM content
generation (`server/`, `game/generation/*`, `game/llm/*`, `stores/generated*`), multi-slot save +
version migration (`saveStore`, `game/save/*`), the standalone Model Studio window, and the in-editor
authoring tabs (NPC/quest/trigger/encounter/spawn editors under `game/editor/*` + `stores/editor*`).

These remain valuable here; the kit simply leaves a `Player` mesh slot, the `onQuestReward` seam, and a
sibling `AreaRenderer` layer as the re-attachment points for any consumer that wants to plug a combat/
content system back on top of the world core.
