import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { usePlayerStore } from '../../stores/playerStore';
import { useEditorCollectibleStore } from '../../stores/editorCollectibleStore';
import { useResourceStore } from '../../stores/resourceStore';
import type { CollectibleShape, CollectibleType } from '../../types/collectible';
import { computeCollectiblePositions, computeCollectibleAirPositions } from './collectibleScatter';
import { CullGate } from '../render/CullGate';
import { playSfx } from '../audio/sfxEngine';

// Primitive (three.js built-in geometry) collectibles. Each collectible TYPE is scattered in the area (count ×
// density) and, on proximity, adds its value to a RESOURCE (resourceStore). Reaching a resource's threshold
// triggers its ability (auto) or arms it for a key. Config lives in the 🟡 Collectibles tab. Respawns on area
// re-entry (keyed by areaId). Ported from the POLI kit fork (per-area pickupDensity dropped → density 1).

const COLLECT_R = 1.6;

const Geometry = ({ shape, size }: { shape: CollectibleShape; size: number }) => {
  switch (shape) {
    case 'sphere': return <sphereGeometry args={[size, 16, 16]} />;
    case 'cone': return <coneGeometry args={[size, size * 2, 16]} />;
    case 'torus': return <torusGeometry args={[size, size * 0.4, 12, 24]} />;
    case 'tetra': return <tetrahedronGeometry args={[size, 0]} />;
    case 'cylinder': return <cylinderGeometry args={[size, size, size * 1.6, 16]} />;
    case 'octa': return <octahedronGeometry args={[size, 0]} />;
    case 'dodeca': return <dodecahedronGeometry args={[size, 0]} />;
    case 'icosa': return <icosahedronGeometry args={[size, 0]} />;
    case 'box':
    default: return <boxGeometry args={[size * 1.6, size * 1.6, size * 1.6]} />;
  }
};

const Collectible = ({ pos, type }: { pos: [number, number, number]; type: CollectibleType }) => {
  const ref = useRef<Group>(null);
  const taken = useRef(false);
  const spin = type.spin !== false;
  useFrame((state) => {
    const g = ref.current;
    if (!g || taken.current) return;
    const pp = usePlayerStore.getState().position;
    if (!pp) return;
    const dx = pp.x - pos[0];
    const dz = pp.z - pos[2];
    const d2 = dx * dx + dz * dz;
    if (!g.visible) g.visible = true;
    if (spin) {
      g.rotation.y += 0.03;
      g.position.y = pos[1] + 0.7 + Math.sin(state.clock.elapsedTime * 2 + pos[0]) * 0.15;
    }
    // Collection: full 3D distance so airborne collectibles require reaching their HEIGHT, while ground ones
    // (player feet ≈ their height) still collect normally.
    const dy = (pp.y + 1) - (pos[1] + 0.7);
    const dist2 = d2 + dy * dy;
    if (dist2 < COLLECT_R * COLLECT_R) {
      taken.current = true;
      g.visible = false;
      useResourceStore.getState().add(type.resourceId, type.value);
      playSfx('collect'); // Phase 10c
    }
  });
  return (
    <group ref={ref} position={[pos[0], pos[1] + 0.7, pos[2]]}>
      <mesh castShadow>
        <Geometry shape={type.shape} size={type.size} />
        <meshStandardMaterial color={type.color} emissive={type.color} emissiveIntensity={type.emissive ?? 0.6} roughness={0.35} metalness={0.3} />
      </mesh>
    </group>
  );
};

const TypeScatter = ({ areaId, type, density }: { areaId: string; type: CollectibleType; density: number }) => {
  const count = Math.max(0, Math.round(type.count * density));
  const airCount = Math.max(0, Math.round((type.airCount ?? 0) * density));
  const minH = type.airMinHeight ?? 3, maxH = type.airMaxHeight ?? 22;
  const ground = useMemo(() => computeCollectiblePositions(areaId, type.id, count), [areaId, type.id, count]);
  const air = useMemo(() => computeCollectibleAirPositions(areaId, type.id, airCount, minH, maxH), [areaId, type.id, airCount, minH, maxH]);
  if (count <= 0 && airCount <= 0) return null;
  // Phase 8c — distance-cull each collectible (unmounts the far ones' spin/proximity useFrame).
  return (
    <>
      {ground.map((p, i) => <CullGate key={`${type.id}-${i}`} id={`coll_${areaId}_${type.id}_${i}`} position={p}><Collectible pos={p} type={type} /></CullGate>)}
      {air.map((p, i) => <CullGate key={`${type.id}-air-${i}`} id={`coll_${areaId}_${type.id}_air_${i}`} position={p}><Collectible pos={p} type={type} /></CullGate>)}
    </>
  );
};

export const CollectibleLayer = ({ areaId }: { areaId: string }) => {
  const types = useEditorCollectibleStore((s) => s.types);
  const density = 1; // per-area pickupDensity is a POLI editorWorldStore concept — flat 1 in this fork
  if (types.length === 0) return null;
  // key by areaId so all collectibles respawn fresh when the area changes.
  return <group key={areaId}>{types.map((t) => <TypeScatter key={t.id} areaId={areaId} type={t} density={density} />)}</group>;
};
