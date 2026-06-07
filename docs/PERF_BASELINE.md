# WebGL / Render Baseline (pre-optimization)

Snapshot of every render-relevant setting **before** the Phase 105 performance pass, captured so we
have a before/after record. Tunable values now live in `src/game/render/renderSettings.ts`; the
Graphics panel (Dock → Graphics) + FPS/draw-call meter let you measure changes live.

Stack: `three@^0.184.0`, `@react-three/fiber@^9.6.1`, `@react-three/drei@^10.7.7`,
`@react-three/rapier@^2.2.0`.

## Main Canvas — `src/App.tsx`
```
<Canvas shadows camera={{ position: [0, 5, 10], fov: 50, near: 0.1, far: 20000 }}>
```
- **gl props**: none set → R3F defaults (antialias on, `powerPreference: 'default'`, alpha true,
  stencil true, depth true).
- **dpr**: not set → `window.devicePixelRatio` (uncapped; 2–3× on hi-DPI displays).
- **shadows**: enabled → PCFShadowMap (default).
- **frameloop**: default `'always'`.
- **performance / PerformanceMonitor / AdaptiveDpr**: none.
- **camera far**: `20000` (very large — inflates the shadow frustum & depth range).
- **tone mapping / outputColorSpace**: three.js defaults (ACESFilmic? no — default `NoToneMapping`
  unless R3F sets; left at library default), sRGB output.

## Lighting & shadows
- **Overworld** `src/game/world/DynamicAmbience.tsx`: DirectionalLight pos `[18,26,12]`,
  time-of-day intensity, **castShadow on**, no explicit shadow-camera bounds or map size (defaults).
  Ambient + Hemisphere vary by time. Fog near/far 20–45 / 80–130 by time/weather.
- **Edit mode** `src/game/edit/EditModeAmbience.tsx`: DirectionalLight pos `[24,36,18]` intensity
  1.5 **castShadow on** (no bounds/map size), Ambient 1.15, Hemisphere 1.0, no fog.
- **Battle** `src/game/battle/BattleScene.tsx`: DirectionalLight intensity 1.15 **castShadow
  shadow-mapSize [1024,1024]**, Ambient 0.45, Hemisphere 0.5, 2× PointLight (intensity 40, dist 30),
  Fog `[#0a1024, 16, 40]`, ContactShadows (res 512), Stars (count 1600), Sparkles (count 70).
- Numerous meshes set `castShadow` / `receiveShadow`.

## Post-processing
- None (no EffectComposer / bloom / FXAA). Battle uses drei Stars / Sparkles / ContactShadows only.

## Characters (the crash driver)
- `src/game/yokai/YokaiGlbModel.tsx`: each instance `SkeletonUtils.clone()`s a full skinned GLB +
  its own `useAnimations` AnimationMixer.
- GLB assets: ~30 yokai models, **~11–18 MB each (~342 MB folder)**; only the player is preloaded
  (`useGLTF.preload` in `PlayerModel.tsx`).
- Spawn paths render without caps/culling: `YokaiSpawnSystem.tsx` (does **not** enforce
  `maxActiveCount`), `EditableYokaiSpawnRenderer.tsx`, `PasserbyRenderer.tsx` (per-NPC `useFrame`).
- No distance despawn, no LOD, no InstancedMesh for characters.

## World geometry
- `ProceduralOutdoorLayer.tsx`: CHUNK_RADIUS 2 → 5×5 = 25 chunks, ~275–450 objects × 2–5 meshes
  each, **unique materials per object** (no instancing) → up to ~2,250 draw calls.
- `TerrainReliefLayer.tsx`: 3×3 chunks × 34×34 verts.
- Decorations / regional set-pieces: many small meshes, not batched.
- Physics: trimesh colliders by default for setpiece/landmark/regional/structure/building
  (`sceneEditMerge.ts`); hull for decoration/prop/scatter; cuboid for ground tiles.

## Memory / lifecycle
- Area switch unmounts via `key={currentAreaId}` (`Environment.tsx`) but **no explicit
  `dispose()`** of geometries/materials/textures and **no `useGLTF` cache clearing** → VRAM
  accumulates across visited areas (→ "accelerated but limited"/context loss).
- **Secondary Canvases**: `YokaiDesignerPanel`, `GeneratedYokaiReviewPanel`, and the Model Studio
  window each create their own WebGL context while open.

## Instrumentation
- Before this pass: none (Leva debug only, no FPS/Stats).
- After: `src/ui/PerfHud.tsx` (FPS, draw calls, triangles, geometries, textures, programs) toggled
  from the Graphics panel.
