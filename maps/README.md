# Maps

Exported **map-data JSON** files live here.

From the in-game **Dock → Map Export** (dev) panel you can select any areas (seed or
generated) and export a self-describing JSON that an LLM can use to understand and design
levels. Each export contains:

- **`legend`** — a dictionary of every object-type *code* + description + fields, the full
  **model catalog** (character GLBs with their animation clips, plus the scene-model registry:
  decor / prop / building / landmark / marker / ground), the coordinate system, biomes, and
  an index of all areas.
- **`areas[]`** — per selected area: meta (name / biome / connections / spawn), the
  **environment construction** (floor / theme / ground / buildings / roads / decorations /
  rooms), and **`objects[]`** where each placement is `{ code, type, sourceId, position:[x,y,z],
  model, params }`. With "Include editor edits" on, live F1-editor placements + transform
  overrides are merged in.

Every placement in a zone is exported, including **`spawnYokai`** (wandering field-spawn
positions from `data/spawnRules`), **`passerby`**, **`randomEvent`**, quest boards, and — with
"Include editor edits" on — editor NPCs / yokai spawns / triggers / encounters / activities and
scene set-pieces. Each object's `type` in the legend is flagged `importable: true/false`.

## Import

The same panel has **📂 Load map JSON**. It reads a map-export file and applies the
**importable** object types — `npc`, `yokai`, `spawnYokai`, `trigger`, `decoration`/`sceneModel`
— into the **reversible editor layer** of each existing area `id` in the file (it never touches
seed source data). Authored-only types (items, doors, gates, fixed encounters, rooms, …) are
reported as *skipped*. So you can ask an LLM to add/move yokai and props in the exported JSON,
load it back, and see the changes in-world; clear them anytime via the editor **Project** tab.

Drop an exported `.json` here, then paste it to ChatGPT / your own LLM and ask it to design a
new area in the same schema — the codes + model catalog tell it exactly what it can place.
