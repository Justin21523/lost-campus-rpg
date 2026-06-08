import { useMemo, useState } from 'react';
import { TransformControls } from '@react-three/drei';
import type { Group } from 'three';
import type { PbrPatch } from '../../types/environmentOverride';
import { useEditorEnvironmentStore } from '../../stores/editorEnvironmentStore';
import { usePbrPatchEditStore } from '../../stores/pbrPatchEditStore';
import { useUiStore } from '../../stores/uiStore';
import { resolveAreaEnvironment } from '../environment/resolveAreaEnvironment';
import { useGroundTextures } from './useGroundTextures';

// Phase 98d — overlapping placeable PBR patches/decals. Each patch is a textured quad (a group so its
// Y-rotation is clean) you can size/position/rotate/scale independently, laid on top of the ground.
// In Edit Mode a patch can be clicked to select + moved/rotated with a TransformControls gizmo; W/E
// switch gizmo mode, Delete removes, Shift+D duplicates (see App.tsx). Visual only.
const Patch = ({ p, areaId }: { p: PbrPatch; areaId: string }) => {
  const pg = useMemo(
    () => ({ albedoUrl: p.albedoKey, normalUrl: p.normalKey, gltfMaterialUrl: p.gltfMaterialUrl, repeat: p.repeat, rotationDeg: 0, normalScale: 1, roughness: 1, metalness: 0, tint: '#ffffff' as string }),
    [p.albedoKey, p.normalKey, p.gltfMaterialUrl, p.repeat],
  );
  const { albedo, normal } = useGroundTextures(pg);
  const editMode = useUiStore((s) => s.editMode);
  const selected = usePbrPatchEditStore((s) => s.selectedId === p.id);
  const mode = usePbrPatchEditStore((s) => s.mode);
  const [grp, setGrp] = useState<Group | null>(null);

  // On gizmo release, bake the group's transform back into the patch (x/z + Y rotation + scale→size).
  const commit = () => {
    if (!grp) return;
    const st = useEditorEnvironmentStore.getState();
    const cur = st.overrides[areaId]?.pbrPatches ?? [];
    const sx = grp.scale.x;
    const sz = grp.scale.z;
    const next = cur.map((q) => (q.id === p.id
      ? { ...q, x: grp.position.x, z: grp.position.z, rotationDeg: (grp.rotation.y * 180) / Math.PI, sizeX: q.sizeX * sx, sizeZ: q.sizeZ * sz }
      : q));
    grp.scale.set(1, 1, 1); // baked into size; reset so it isn't double-applied next render
    st.setOverride(areaId, { pbrPatches: next });
  };

  return (
    <>
      <group
        ref={setGrp}
        position={[p.x, p.y ?? 0.05, p.z]}
        rotation={[0, (p.rotationDeg * Math.PI) / 180, 0]}
        onClick={(e) => { if (editMode) { e.stopPropagation(); usePbrPatchEditStore.getState().select(p.id); } }}
      >
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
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
        {selected && editMode && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <planeGeometry args={[p.sizeX, p.sizeZ]} />
            <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.5} />
          </mesh>
        )}
      </group>
      {selected && editMode && grp && (
        <TransformControls object={grp} mode={mode} showY={mode !== 'translate'} showX={mode !== 'rotate'} showZ={mode !== 'rotate'} onMouseUp={commit} />
      )}
    </>
  );
};

export const PbrPatchLayer = ({ areaId }: { areaId: string }) => {
  useEditorEnvironmentStore((s) => s.overrides);
  useEditorEnvironmentStore((s) => s.defaultMode);
  const env = resolveAreaEnvironment(areaId);
  if (env.isIndoor || env.pbrPatches.length === 0) return null;
  return <>{env.pbrPatches.map((p) => <Patch key={p.id} p={p} areaId={areaId} />)}</>;
};
