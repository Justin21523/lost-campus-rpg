import { GLTFLoader } from 'three-stdlib';
import { Mesh, MeshStandardMaterial, type Texture } from 'three';

// Phase 98d — GLTF/GLB material library. Every .glb/.gltf in src/assets/materials/ is auto-discovered
// (no manual registry) and offered in the editor's GLTF-material picker. Picking one extracts its first
// MeshStandardMaterial's PBR maps so a whole authored material can drive the ground / terrain surface.

const ROOT = '/src/assets/materials/';

const MODULES = import.meta.glob('/src/assets/materials/**/*.{glb,gltf}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

export interface MaterialSet {
  key: string;   // path under src/assets/materials/ (stable, persisted)
  label: string;
  url: string;   // Vite-hashed runtime URL
}

export const MATERIAL_SETS: MaterialSet[] = Object.entries(MODULES)
  .map(([abs, url]) => {
    const key = abs.startsWith(ROOT) ? abs.slice(ROOT.length) : abs;
    const label = (key.split('/').pop() || key).replace(/\.[^.]+$/, '').replace(/[_-]/g, ' ');
    return { key, label, url };
  })
  .sort((a, b) => a.label.localeCompare(b.label));

const keyToUrl = new Map<string, string>(MATERIAL_SETS.map((m) => [m.key, m.url]));

// Map a stored value (library key OR literal URL) to a loadable URL, or undefined.
export function resolveMaterialUrl(value?: string): string | undefined {
  if (!value) return undefined;
  const mapped = keyToUrl.get(value);
  if (mapped) return mapped;
  if (value.startsWith('/') || value.startsWith('http') || value.includes('.')) return value;
  return undefined;
}

export interface GltfMaterialMaps {
  map?: Texture | null;
  normalMap?: Texture | null;
  roughnessMap?: Texture | null;
  metalnessMap?: Texture | null;
  aoMap?: Texture | null;
}

const loader = new GLTFLoader();
const cache = new Map<string, GltfMaterialMaps | null>();

// Load a GLB and return its first MeshStandardMaterial's PBR maps (cached; soft-fail null).
export function loadGltfMaterial(url: string): Promise<GltfMaterialMaps | null> {
  const hit = cache.get(url);
  if (hit !== undefined) return Promise.resolve(hit);
  return loader
    .loadAsync(encodeURI(url))
    .then((gltf) => {
      const mats: MeshStandardMaterial[] = [];
      gltf.scene.traverse((o) => {
        const m = (o as Mesh).material;
        const arr = Array.isArray(m) ? m : [m];
        for (const x of arr) if (x instanceof MeshStandardMaterial) mats.push(x);
      });
      const found = mats[0] ?? null;
      const maps: GltfMaterialMaps | null = found
        ? {
            map: found.map,
            normalMap: found.normalMap,
            roughnessMap: found.roughnessMap,
            metalnessMap: found.metalnessMap,
            aoMap: found.aoMap,
          }
        : null;
      cache.set(url, maps);
      return maps;
    })
    .catch(() => {
      cache.set(url, null);
      return null;
    });
}
