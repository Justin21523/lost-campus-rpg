import { useMemo } from 'react';
import type { PbrPatch } from '../../types/environmentOverride';
import { useEditorEnvironmentStore } from '../../stores/editorEnvironmentStore';
import { resolveAreaEnvironment } from '../environment/resolveAreaEnvironment';
import { useGroundTextures } from './useGroundTextures';

// Phase 98d — overlapping placeable PBR patches/decals. Each patch is a textured quad you can size,
// position, rotate and scale (texture tiling) independently, laid on top of the base ground. Reuses
// useGroundTextures for albedo/normal loading (image keys or a GLTF material). Visual only.
const Patch = ({ p }: { p: PbrPatch }) => {
  const pg = useMemo(
    () => ({ albedoUrl: p.albedoKey, normalUrl: p.normalKey, gltfMaterialUrl: p.gltfMaterialUrl, repeat: p.repeat, rotationDeg: 0, normalScale: 1, roughness: 1, metalness: 0, tint: '#ffffff' as string }),
    [p.albedoKey, p.normalKey, p.gltfMaterialUrl, p.repeat],
  );
  const { albedo, normal } = useGroundTextures(pg);
  return (
    <mesh position={[p.x, p.y ?? 0.05, p.z]} rotation={[-Math.PI / 2, 0, (p.rotationDeg * Math.PI) / 180]} receiveShadow>
      <planeGeometry args={[p.sizeX, p.sizeZ]} />
      <meshStandardMaterial
        key={`${!!albedo}-${!!normal}`}
        map={albedo ?? undefined}
        normalMap={normal ?? undefined}
        roughness={1}
        polygonOffset
        polygonOffsetFactor={-1}
        polygonOffsetUnits={-1}
      />
    </mesh>
  );
};

export const PbrPatchLayer = ({ areaId }: { areaId: string }) => {
  useEditorEnvironmentStore((s) => s.overrides);
  useEditorEnvironmentStore((s) => s.defaultMode);
  const env = resolveAreaEnvironment(areaId);
  if (env.isIndoor || env.pbrPatches.length === 0) return null;
  return <>{env.pbrPatches.map((p) => <Patch key={p.id} p={p} />)}</>;
};
