# Ground / terrain GLTF materials

Drop `.glb` / `.gltf` files here. They are **auto-discovered** at build time
(`import.meta.glob` in `src/game/world/gltfMaterial.ts`) and appear in the in-editor
**GLTF material** picker (F1 → 🌤 Environment → Ground = Flat PBR / Heightfield → Surface).

When you pick one, its first `MeshStandardMaterial`'s PBR texture maps (base colour, normal,
roughness, metalness, ambient occlusion) are extracted and applied to the ground / terrain — so
you can reuse a whole authored material instead of wiring individual image files.

- Subfolders are fine (e.g. `rock/granite.glb`); the relative path is the stable key stored in the
  area's Environment override.
- A material that fails to load (or has no standard material) falls back soft to the tint colour.
- For plain image maps (albedo/normal/roughness/ao) use `src/assets/textures/` instead.
