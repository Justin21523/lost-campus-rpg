import { PlaneGeometry, MathUtils } from 'three';
import type { ResolvedEnvironment } from '../environment/resolveAreaEnvironment';
import { hashString } from './terrainModel';

// Phase 98c — parametric heightfield terrain. Combines seeded fBm value-noise with an optional
// grayscale heightmap image, flattened near the origin so the player never spawns inside a hill.
// buildTerrainGeometry returns a displaced PlaneGeometry whose trimesh (Rapier colliders="trimesh")
// becomes the walkable surface — so the visual mesh and collision are guaranteed identical.

type TerrainCfg = ResolvedEnvironment['terrain'];

// Smooth hash-based value noise in [0,1].
function valueNoise(ix: number, iz: number, seed: number): number {
  const v = Math.sin(ix * 127.1 + iz * 311.7 + seed * 0.000123) * 43758.5453;
  return v - Math.floor(v);
}
function smoothValue(x: number, z: number, seed: number): number {
  const x0 = Math.floor(x);
  const z0 = Math.floor(z);
  const fx = x - x0;
  const fz = z - z0;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const n00 = valueNoise(x0, z0, seed);
  const n10 = valueNoise(x0 + 1, z0, seed);
  const n01 = valueNoise(x0, z0 + 1, seed);
  const n11 = valueNoise(x0 + 1, z0 + 1, seed);
  return MathUtils.lerp(MathUtils.lerp(n00, n10, ux), MathUtils.lerp(n01, n11, ux), uz);
}

// Fractal Brownian motion in [-1,1].
export function seededFbm(x: number, z: number, cfg: TerrainCfg): number {
  const seed = hashString(String(cfg.seed));
  let freq = cfg.frequency;
  let amp = 1;
  let sum = 0;
  let norm = 0;
  const octaves = Math.max(1, Math.min(5, Math.round(cfg.octaves)));
  for (let i = 0; i < octaves; i++) {
    sum += smoothValue(x * freq, z * freq, seed + i * 17) * amp;
    norm += amp;
    freq *= 2;
    amp *= 0.5;
  }
  return (sum / norm) * 2 - 1;
}

// Sample the grayscale heightmap (ImageData) at normalised patch coords → luminance in [0,1].
function sampleHeightmap(x: number, z: number, cfg: TerrainCfg, img: ImageData): number {
  const half = cfg.size / 2;
  const u = MathUtils.clamp((x + half) / cfg.size, 0, 1);
  const v = MathUtils.clamp((z + half) / cfg.size, 0, 1);
  const px = Math.min(img.width - 1, Math.floor(u * img.width));
  const py = Math.min(img.height - 1, Math.floor(v * img.height));
  const idx = (py * img.width + px) * 4;
  const lum = (img.data[idx] * 0.299 + img.data[idx + 1] * 0.587 + img.data[idx + 2] * 0.114) / 255;
  return cfg.heightmapInvert ? 1 - lum : lum;
}

export function sampleHeight(x: number, z: number, cfg: TerrainCfg, img?: ImageData | null): number {
  const noise = seededFbm(x, z, cfg) * cfg.amplitude;
  const hm = img && cfg.heightmapAmplitude ? (sampleHeightmap(x, z, cfg, img) - 0.5) * 2 * cfg.heightmapAmplitude : 0;
  // Flatten toward the origin so the spawn area stays level.
  const dist = Math.hypot(x, z);
  const flatten = cfg.flattenRadius > 0 ? MathUtils.smoothstep(dist, 0, cfg.flattenRadius) : 1;
  return cfg.baseOffset + (noise + hm) * flatten;
}

export function buildTerrainGeometry(cfg: TerrainCfg, img?: ImageData | null): PlaneGeometry {
  const geo = new PlaneGeometry(cfg.size, cfg.size, cfg.segments, cfg.segments);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setY(i, sampleHeight(pos.getX(i), pos.getZ(i), cfg, img));
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.setAttribute('uv1', geo.getAttribute('uv').clone()); // aoMap reads uv1
  return geo;
}

// Load a grayscale heightmap into ImageData (cached). Same-origin (library / public) works; a remote
// image that taints the canvas fails soft → null (terrain falls back to noise only).
const hmCache = new Map<string, ImageData | null>();
export function loadHeightmap(url: string): Promise<ImageData | null> {
  const cached = hmCache.get(url);
  if (cached !== undefined) return Promise.resolve(cached);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const cap = 512; // cap sampling resolution
        const scale = Math.min(1, cap / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) { hmCache.set(url, null); resolve(null); return; }
        ctx.drawImage(img, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h);
        hmCache.set(url, data);
        resolve(data);
      } catch { hmCache.set(url, null); resolve(null); }
    };
    img.onerror = () => { hmCache.set(url, null); resolve(null); };
    img.src = url;
  });
}
