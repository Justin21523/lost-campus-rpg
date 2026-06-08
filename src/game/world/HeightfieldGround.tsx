import { useEffect, useMemo, useState } from 'react';
import { RigidBody, CuboidCollider } from '@react-three/rapier';
import { useEditorEnvironmentStore } from '../../stores/editorEnvironmentStore';
import { resolveAreaEnvironment } from '../environment/resolveAreaEnvironment';
import { resolveTextureUrl } from './textureLibrary';
import { useGroundTextures } from './useGroundTextures';
import { buildTerrainGeometry, loadHeightmap } from './heightfieldTerrain';
import { TerrainWater } from './TerrainWater';

// Phase 98c — walkable undulating terrain. The displaced PlaneGeometry IS the collision surface
// (Rapier colliders="trimesh"), so visual and physics match exactly and the player can walk up/down
// slopes and into valleys. A deep flat safety net catches falls past the patch edge. Reuses the
// Phase-98b PBR surface (useGroundTextures) so terrain can be both bumpy and textured. Indoor /
// non-heightfield areas render nothing.
export const HeightfieldGround = ({ areaId }: { areaId: string }) => {
  useEditorEnvironmentStore((s) => s.overrides);
  useEditorEnvironmentStore((s) => s.defaultMode);
  const env = resolveAreaEnvironment(areaId);
  const { size, segments, amplitude, frequency, octaves, seed, baseOffset, flattenRadius, heightmapAmplitude, heightmapInvert, heightmapUrl } = env.terrain;
  const tex = useGroundTextures(env.pbrGround);

  // Load the optional heightmap into ImageData (async only — no synchronous setState in the effect).
  const [imageData, setImageData] = useState<ImageData | null>(null);
  useEffect(() => {
    const u = heightmapUrl ? resolveTextureUrl(heightmapUrl) : undefined;
    if (!u || !heightmapAmplitude) return;
    let cancelled = false;
    void loadHeightmap(u).then((d) => { if (!cancelled) setImageData(d); });
    return () => { cancelled = true; };
  }, [heightmapUrl, heightmapAmplitude]);
  // Only feed the image into the terrain when a heightmap is actually configured.
  const img = heightmapUrl && heightmapAmplitude ? imageData : null;

  const cfg = useMemo(
    () => ({ size, segments, amplitude, frequency, octaves, seed, baseOffset, flattenRadius, heightmapAmplitude, heightmapInvert, heightmapUrl }),
    [size, segments, amplitude, frequency, octaves, seed, baseOffset, flattenRadius, heightmapAmplitude, heightmapInvert, heightmapUrl],
  );
  const geom = useMemo(() => buildTerrainGeometry(cfg, img), [cfg, img]);
  useEffect(() => () => geom.dispose(), [geom]);

  if (env.isIndoor || env.groundType !== 'heightfield') return null;

  const g = env.pbrGround;
  const { albedo, normal, rough, ao } = tex;

  return (
    <>
      {/* The displaced terrain mesh doubles as the walk surface (auto trimesh collider). */}
      <RigidBody type="fixed" colliders="trimesh">
        <mesh geometry={geom} receiveShadow castShadow>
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
      </RigidBody>

      {/* Deep flat safety net — catches a fall past the terrain patch edge. */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[size / 2, 0.5, size / 2]} position={[0, env.groundCatchY - 1, 0]} />
      </RigidBody>

      <TerrainWater size={size} water={env.terrain.water} />
    </>
  );
};
