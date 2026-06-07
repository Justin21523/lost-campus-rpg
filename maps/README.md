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

Drop an exported `.json` here, then paste it to ChatGPT / your own LLM and ask it to design a
new area in the same schema — the codes + model catalog tell it exactly what it can place.
