import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { TextureLoader, SRGBColorSpace, NoColorSpace, RepeatWrapping, PlaneGeometry, type Texture } from 'three';
import { useEditorEnvironmentStore } from '../../stores/editorEnvironmentStore';
import { resolveAreaEnvironment } from '../environment/resolveAreaEnvironment';
import { resolveTextureUrl } from './textureLibrary';

// Phase 98b — optional flat PBR ground: a large three.js plane with a meshStandardMaterial whose maps
// are referenced by path/URL (drop files in public/textures/). Rendered just above ZoneFloor (which
// keeps the collider) when the area's Environment groundType is 'flatPbr'. A missing/typo URL fails
// soft — the tinted plane still shows. Indoor areas are skipped.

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

export const FlatPbrGround = ({ areaId, size = 1000 }: { areaId: string; size?: number }) => {
  // Subscribe so the ground re-resolves when overrides / default mode change.
  useEditorEnvironmentStore((s) => s.overrides);
  useEditorEnvironmentStore((s) => s.defaultMode);
  const gl = useThree((s) => s.gl);
  const env = resolveAreaEnvironment(areaId);
  const g = env.pbrGround;

  // Stored values may be a library key or a literal URL — resolve both to a loadable URL.
  const albedo = useMemo(() => { const u = resolveTextureUrl(g.albedoUrl); return u ? loadTex(u, true) : null; }, [g.albedoUrl]);
  const normal = useMemo(() => { const u = resolveTextureUrl(g.normalUrl); return u ? loadTex(u, false) : null; }, [g.normalUrl]);
  const rough = useMemo(() => { const u = resolveTextureUrl(g.roughnessUrl); return u ? loadTex(u, false) : null; }, [g.roughnessUrl]);
  const ao = useMemo(() => { const u = resolveTextureUrl(g.aoUrl); return u ? loadTex(u, false) : null; }, [g.aoUrl]);

  // Plane geometry with a uv1 set so aoMap works (three r152+ reads the uv1 attribute).
  const geom = useMemo(() => {
    const p = new PlaneGeometry(size, size, 1, 1);
    p.setAttribute('uv1', p.getAttribute('uv').clone());
    return p;
  }, [size]);
  useEffect(() => () => geom.dispose(), [geom]);

  // Apply tiling + anisotropy whenever the maps or repeat change.
  useEffect(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    [albedo, normal, rough, ao].forEach((t) => {
      if (!t) return;
      t.repeat.set(g.repeat, g.repeat);
      t.anisotropy = maxAniso;
      t.needsUpdate = true;
    });
  }, [albedo, normal, rough, ao, g.repeat, gl]);

  if (env.isIndoor || env.groundType !== 'flatPbr') return null;

  return (
    <mesh geometry={geom} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
      {/* key forces a material rebuild when the SET of maps changes (shader recompile). */}
      <meshStandardMaterial
        key={`${!!albedo}-${!!normal}-${!!rough}-${!!ao}`}
        color={g.tint}
        map={albedo ?? undefined}
        normalMap={normal ?? undefined}
        roughnessMap={rough ?? undefined}
        aoMap={ao ?? undefined}
        roughness={g.roughness}
        metalness={g.metalness}
        normalScale={[g.normalScale, g.normalScale]}
      />
    </mesh>
  );
};
