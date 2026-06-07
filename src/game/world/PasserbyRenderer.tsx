import { Suspense, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { YokaiGlbModel } from '../yokai/YokaiGlbModel';
import type { PasserbyDef } from '../../types/areaDef';
import { useUiStore } from '../../stores/uiStore';
import { useSceneEditStore, isKeyDeleted, useIsAreaClearActive } from '../../stores/sceneEditStore';
import { objKey } from '../edit/sceneEditMerge';
import { EditableScenery } from '../edit/EditableScenery';
import { CullGate } from '../render/CullGate';

const StubPasserby = ({ color, shape }: { color: string; shape: NonNullable<PasserbyDef['stubShape']> }) => (
  <mesh castShadow>
    {shape === 'box' ? (
      <boxGeometry args={[0.65, 1.4, 0.5]} />
    ) : shape === 'sphere' ? (
      <sphereGeometry args={[0.52, 16, 16]} />
    ) : (
      <capsuleGeometry args={[0.38, 0.85, 4, 8]} />
    )}
    <meshStandardMaterial color={color} roughness={0.78} />
  </mesh>
);

// Phase 85 — default character models for passersby that have no assigned model.
const DEFAULT_NPC_MODELS = ['sunglasses_boy', 'martial_boy', 'soccer_boy', 'ninja', 'sakura_man', 'muscle_man'];
function defaultNpcModel(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return DEFAULT_NPC_MODELS[h % DEFAULT_NPC_MODELS.length];
}

const WanderingNpc = ({ areaId, def }: { areaId: string; def: PasserbyDef }) => {
  const editMode = useUiStore((s) => s.editMode);
  const liveDeleted = useSceneEditStore((s) => s.deleted);
  const groupRef = useRef<THREE.Group>(null);
  const waypointIdxRef = useRef(0);
  const pauseElapsedRef = useRef(0);
  const movingRef = useRef(true);
  const lastMotionRef = useRef<'walk' | 'idle'>('walk');
  const [motion, setMotion] = useState<'walk' | 'idle'>('walk');

  const speed = def.speed ?? 1.5;
  const pauseDuration = def.pauseDuration ?? 1.2;
  const shape = def.stubShape ?? 'capsule';

  useFrame(({ clock }, delta) => {
    if (editMode) return; // frozen + selectable while editing
    if (!groupRef.current || def.waypoints.length < 2) return;

    const nextIdx = (waypointIdxRef.current + 1) % def.waypoints.length;
    const nextWp = def.waypoints[nextIdx];
    const pos = groupRef.current.position;

    if (!movingRef.current) {
      pauseElapsedRef.current += delta;
      if (pauseElapsedRef.current >= pauseDuration) {
        movingRef.current = true;
        pauseElapsedRef.current = 0;
        waypointIdxRef.current = nextIdx;
        if (lastMotionRef.current !== 'walk') {
          lastMotionRef.current = 'walk';
          setMotion('walk');
        }
      }
      return;
    }

    const target = new THREE.Vector3(...nextWp);
    const dir = new THREE.Vector3().subVectors(target, pos);
    const dist = dir.length();

    if (dist < 0.12) {
      pos.set(...nextWp);
      movingRef.current = false;
      pauseElapsedRef.current = 0;
      if (lastMotionRef.current !== 'idle') {
        lastMotionRef.current = 'idle';
        setMotion('idle');
      }
      return;
    }

    groupRef.current.rotation.y = Math.atan2(dir.x, dir.z);
    dir.normalize().multiplyScalar(Math.min(speed * delta, dist));
    pos.add(dir);
    pos.y = def.waypoints[0][1] + Math.sin(clock.elapsedTime * 2.2) * 0.025;
  });

  // Use the assigned model, else a default character model (Phase 85).
  const assetId = def.modelStatus === 'ready' && def.modelAssetId ? def.modelAssetId : defaultNpcModel(def.id);
  const model = (
    <Suspense fallback={<StubPasserby color={def.color} shape={shape} />}>
      <YokaiGlbModel assetId={assetId} motion={motion} />
    </Suspense>
  );

  const key = objKey(areaId, 'npc', `pass_${def.id}`);
  if (isKeyDeleted(key, liveDeleted)) return null;

  // Edit mode: frozen at its start point, selectable/movable like any object.
  if (editMode) {
    return (
      <EditableScenery objKey={key} base={{ position: def.waypoints[0], rotation: [0, 0, 0], scale: def.scale ?? 1 }}>
        {model}
      </EditableScenery>
    );
  }
  return (
    <group ref={groupRef} position={def.waypoints[0]} scale={def.scale ?? 1}>
      {model}
    </group>
  );
};

export const PasserbyRenderer = ({ areaId, passersby }: { areaId: string; passersby: PasserbyDef[] }) => {
  // In play, distance-cull ambient passersby (they're pure atmosphere). In edit mode keep them all
  // visible/selectable.
  const editMode = useUiStore((s) => s.editMode);
  const cleared = useIsAreaClearActive();
  // Authored passersby are seed content — hidden when the area is cleared/wiped (e.g. before import).
  if (cleared && !editMode) return null;
  return (
    <>
      {passersby.map((def) =>
        editMode ? (
          <WanderingNpc key={def.id} areaId={areaId} def={def} />
        ) : (
          <CullGate key={def.id} id={`passerby_${areaId}_${def.id}`} position={def.waypoints[0]}>
            <WanderingNpc areaId={areaId} def={def} />
          </CullGate>
        ),
      )}
    </>
  );
};
