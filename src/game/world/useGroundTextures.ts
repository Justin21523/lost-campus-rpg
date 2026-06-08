import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { TextureLoader, SRGBColorSpace, NoColorSpace, RepeatWrapping, type Texture } from 'three';
import type { ResolvedEnvironment } from '../environment/resolveAreaEnvironment';
import { resolveTextureUrl } from './textureLibrary';

// Phase 98c — shared PBR ground-texture loading (extracted from FlatPbrGround so the heightfield
// terrain uses identical handling). Loads albedo/normal/roughness/ao by library key or URL, sets the
// correct colour space, tiling and anisotropy. A missing/typo value resolves to null → tint fallback.

type PbrGround = ResolvedEnvironment['pbrGround'];

const loader = new TextureLoader();
const cache = new Map<string, Texture>(); // keyed by `${url}|${colourSpace}`

function loadTex(url: string, srgb: boolean): Texture {
  const key = `${url}|${srgb ? 's' : 'l'}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const tex = loader.load(url);
  tex.colorSpace = srgb ? SRGBColorSpace : NoColorSpace;
  tex.wrapS = RepeatWrapping;
  tex.wrapT = RepeatWrapping;
  cache.set(key, tex);
  return tex;
}

export interface GroundTextures {
  albedo: Texture | null;
  normal: Texture | null;
  rough: Texture | null;
  ao: Texture | null;
}

export function useGroundTextures(g: PbrGround): GroundTextures {
  const gl = useThree((s) => s.gl);

  // Stored values may be a library key or a literal URL — resolve both to a loadable URL.
  const albedo = useMemo(() => { const u = resolveTextureUrl(g.albedoUrl); return u ? loadTex(u, true) : null; }, [g.albedoUrl]);
  const normal = useMemo(() => { const u = resolveTextureUrl(g.normalUrl); return u ? loadTex(u, false) : null; }, [g.normalUrl]);
  const rough = useMemo(() => { const u = resolveTextureUrl(g.roughnessUrl); return u ? loadTex(u, false) : null; }, [g.roughnessUrl]);
  const ao = useMemo(() => { const u = resolveTextureUrl(g.aoUrl); return u ? loadTex(u, false) : null; }, [g.aoUrl]);

  useEffect(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    [albedo, normal, rough, ao].forEach((t) => {
      if (!t) return;
      t.repeat.set(g.repeat, g.repeat);
      t.anisotropy = maxAniso;
      t.needsUpdate = true;
    });
  }, [albedo, normal, rough, ao, g.repeat, gl]);

  return { albedo, normal, rough, ao };
}
