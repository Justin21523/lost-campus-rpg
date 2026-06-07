import type { PropType } from '../../types/interiorProp';
import type { PropMaterial } from './PropMaterialResolver';
import { SceneGlbModel } from '../world/SceneGlbModel';
import { PROP_MODELS } from '../../data/sceneModelRegistry';

const LEG = '#5b4636';
const FRAME = '#3f3f46';

interface PropMeshProps {
  propType: PropType;
  material: PropMaterial;
  scale: number;
}

// PropFactory: maps a PropType to a simple primitive mesh assembly. The primary
// surface uses the resolved material; small secondary parts use fixed colors.
const PropPrimitive = ({ propType, material, scale: s }: PropMeshProps) => {
  const M = <meshStandardMaterial {...material} />;
  const legs = (positions: Array<[number, number, number]>, h: number) => (
    <>
      {positions.map(([x, y, z], i) => (
        <mesh key={i} position={[x * s, y * s, z * s]}>
          <boxGeometry args={[0.07 * s, h * s, 0.07 * s]} />
          <meshStandardMaterial color={LEG} />
        </mesh>
      ))}
    </>
  );

  switch (propType) {
    case 'desk':
      return (
        <>
          <mesh castShadow position={[0, 0.72 * s, 0]}><boxGeometry args={[1.4 * s, 0.06 * s, 0.6 * s]} />{M}</mesh>
          {legs([[-0.6, 0.36, 0.25], [0.6, 0.36, 0.25], [-0.6, 0.36, -0.25], [0.6, 0.36, -0.25]], 0.72)}
        </>
      );
    case 'chair':
      return (
        <>
          <mesh castShadow position={[0, 0.45 * s, 0]}><boxGeometry args={[0.45 * s, 0.06 * s, 0.45 * s]} />{M}</mesh>
          <mesh castShadow position={[0, 0.75 * s, -0.2 * s]}><boxGeometry args={[0.45 * s, 0.55 * s, 0.06 * s]} />{M}</mesh>
          {legs([[-0.18, 0.22, 0.18], [0.18, 0.22, 0.18], [-0.18, 0.22, -0.18], [0.18, 0.22, -0.18]], 0.45)}
        </>
      );
    case 'table':
      return (
        <>
          <mesh castShadow position={[0, 0.74 * s, 0]}><boxGeometry args={[1.6 * s, 0.08 * s, 1.0 * s]} />{M}</mesh>
          {legs([[-0.7, 0.37, 0.42], [0.7, 0.37, 0.42], [-0.7, 0.37, -0.42], [0.7, 0.37, -0.42]], 0.74)}
        </>
      );
    case 'bench':
      return (
        <>
          <mesh castShadow position={[0, 0.4 * s, 0]}><boxGeometry args={[1.6 * s, 0.12 * s, 0.4 * s]} />{M}</mesh>
          {legs([[-0.7, 0.2, 0], [0.7, 0.2, 0]], 0.4)}
        </>
      );
    case 'bookshelf':
    case 'archiveShelf':
    case 'bookshelfWall': {
      const w = propType === 'bookshelfWall' ? 3.2 : propType === 'archiveShelf' ? 1.6 : 1.5;
      const h = propType === 'bookshelfWall' ? 2.4 : propType === 'archiveShelf' ? 2.0 : 1.8;
      const d = propType === 'archiveShelf' ? 0.6 : propType === 'bookshelfWall' ? 0.5 : 0.3;
      return (
        <>
          <mesh castShadow position={[0, (h / 2) * s, 0]}><boxGeometry args={[w * s, h * s, d * s]} />{M}</mesh>
          {[0.7, 0.2, -0.3].map((yo, i) => (
            <mesh key={i} position={[0, (h / 2 + yo) * s, (d / 2 + 0.01) * s]}>
              <boxGeometry args={[(w - 0.1) * s, 0.05 * s, 0.02 * s]} />
              <meshStandardMaterial color={LEG} />
            </mesh>
          ))}
        </>
      );
    }
    case 'locker':
      return <mesh castShadow position={[0, 0.9 * s, 0]}><boxGeometry args={[0.5 * s, 1.8 * s, 0.4 * s]} />{M}</mesh>;
    case 'cabinet':
      return (
        <>
          <mesh castShadow position={[0, 0.8 * s, 0]}><boxGeometry args={[1.2 * s, 1.6 * s, 0.5 * s]} />{M}</mesh>
          {[-0.3, 0.3].map((x) => (
            <mesh key={x} position={[x * s, 0.8 * s, 0.26 * s]}><boxGeometry args={[0.5 * s, 1.4 * s, 0.02 * s]} /><meshStandardMaterial color={FRAME} /></mesh>
          ))}
        </>
      );
    case 'counter':
    case 'airportCounter': {
      const w = propType === 'airportCounter' ? 3.2 : 3.0;
      const d = propType === 'airportCounter' ? 1.0 : 0.8;
      return (
        <>
          <mesh castShadow position={[0, 0.55 * s, 0]}><boxGeometry args={[w * s, 1.1 * s, d * s]} />{M}</mesh>
          <mesh castShadow position={[0, 1.14 * s, 0.1 * s]}><boxGeometry args={[(w + 0.2) * s, 0.1 * s, (d + 0.2) * s]} /><meshStandardMaterial color="#e2e8f0" /></mesh>
          {propType === 'airportCounter' && (
            <mesh position={[0, 1.6 * s, -0.3 * s]}><boxGeometry args={[1.0 * s, 0.5 * s, 0.04 * s]} /><meshStandardMaterial color="#1e293b" emissive="#60a5fa" emissiveIntensity={0.4} /></mesh>
          )}
        </>
      );
    }
    case 'cafeteriaTable':
      return (
        <>
          <mesh castShadow position={[0, 0.74 * s, 0]}><boxGeometry args={[2.6 * s, 0.08 * s, 0.9 * s]} />{M}</mesh>
          {[-0.65, 0.65].map((z) => (
            <mesh key={z} castShadow position={[0, 0.42 * s, z * s]}><boxGeometry args={[2.6 * s, 0.1 * s, 0.3 * s]} /><meshStandardMaterial color="#94a3b8" /></mesh>
          ))}
          {legs([[-1.1, 0.37, 0], [1.1, 0.37, 0]], 0.74)}
        </>
      );
    case 'vendingMachine':
      return (
        <>
          <mesh castShadow position={[0, 0.95 * s, 0]}><boxGeometry args={[0.9 * s, 1.9 * s, 0.5 * s]} />{M}</mesh>
          <mesh position={[0, 1.15 * s, 0.26 * s]}><boxGeometry args={[0.7 * s, 0.9 * s, 0.02 * s]} /><meshStandardMaterial color="#60a5fa" emissive="#60a5fa" emissiveIntensity={0.6} /></mesh>
        </>
      );
    case 'noticeBoard':
      return (
        <>
          {[-0.7, 0.7].map((x) => (
            <mesh key={x} position={[x * s, 0.7 * s, 0]}><boxGeometry args={[0.1 * s, 1.4 * s, 0.1 * s]} /><meshStandardMaterial color={LEG} /></mesh>
          ))}
          <mesh castShadow position={[0, 1.25 * s, 0]}><boxGeometry args={[1.8 * s, 1.0 * s, 0.08 * s]} />{M}</mesh>
        </>
      );
    case 'blackboard':
      return (
        <>
          <mesh castShadow position={[0, 1.3 * s, 0]}><boxGeometry args={[3.0 * s, 1.4 * s, 0.1 * s]} /><meshStandardMaterial color="#854d0e" /></mesh>
          <mesh position={[0, 1.3 * s, 0.06 * s]}><boxGeometry args={[2.8 * s, 1.2 * s, 0.02 * s]} />{M}</mesh>
        </>
      );
    case 'lamp':
      return (
        <>
          <mesh position={[0, 1.0 * s, 0]}><cylinderGeometry args={[0.05 * s, 0.07 * s, 2.0 * s, 8]} /><meshStandardMaterial color={FRAME} /></mesh>
          <mesh position={[0, 2.0 * s, 0]}><sphereGeometry args={[0.2 * s, 10, 10]} />{M}</mesh>
        </>
      );
    case 'plant':
      return (
        <>
          <mesh castShadow position={[0, 0.2 * s, 0]}><cylinderGeometry args={[0.28 * s, 0.22 * s, 0.4 * s, 10]} /><meshStandardMaterial color="#7c4a2d" /></mesh>
          <mesh castShadow position={[0, 0.7 * s, 0]}><sphereGeometry args={[0.4 * s, 10, 10]} />{M}</mesh>
        </>
      );
    case 'crate':
      return <mesh castShadow position={[0, 0.35 * s, 0]}><boxGeometry args={[0.7 * s, 0.7 * s, 0.7 * s]} />{M}</mesh>;
    case 'boxStack':
      return (
        <>
          <mesh castShadow position={[0, 0.4 * s, 0]}><boxGeometry args={[1.0 * s, 0.8 * s, 1.0 * s]} />{M}</mesh>
          <mesh castShadow position={[0.1 * s, 1.05 * s, 0.05 * s]}><boxGeometry args={[0.7 * s, 0.6 * s, 0.7 * s]} /><meshStandardMaterial color="#a16207" /></mesh>
        </>
      );
    case 'portCargoCrate':
      return (
        <>
          <mesh castShadow position={[0, 1.2 * s, 0]}><boxGeometry args={[2.6 * s, 2.4 * s, 2.6 * s]} />{M}</mesh>
          {[-0.8, 0, 0.8].map((x) => (
            <mesh key={x} position={[x * s, 1.2 * s, 1.31 * s]}><boxGeometry args={[0.1 * s, 2.3 * s, 0.04 * s]} /><meshStandardMaterial color="#0f172a" /></mesh>
          ))}
        </>
      );
    case 'sofa':
      return (
        <>
          <mesh castShadow position={[0, 0.35 * s, 0]}><boxGeometry args={[2.2 * s, 0.5 * s, 0.9 * s]} />{M}</mesh>
          <mesh castShadow position={[0, 0.8 * s, -0.35 * s]}><boxGeometry args={[2.2 * s, 0.6 * s, 0.2 * s]} />{M}</mesh>
          {[-1.0, 1.0].map((x) => (
            <mesh key={x} castShadow position={[x * s, 0.6 * s, 0]}><boxGeometry args={[0.2 * s, 0.5 * s, 0.9 * s]} />{M}</mesh>
          ))}
        </>
      );
    case 'sign':
      return (
        <>
          <mesh position={[0, 0.6 * s, 0]}><cylinderGeometry args={[0.05 * s, 0.05 * s, 1.2 * s, 6]} /><meshStandardMaterial color={LEG} /></mesh>
          <mesh castShadow position={[0, 1.3 * s, 0]}><boxGeometry args={[1.0 * s, 0.5 * s, 0.06 * s]} />{M}</mesh>
        </>
      );
    case 'rug':
      return <mesh receiveShadow position={[0, 0.03 * s, 0]}><boxGeometry args={[2.4 * s, 0.04 * s, 1.6 * s]} />{M}</mesh>;
    case 'pillar':
      return <mesh castShadow position={[0, 1.5 * s, 0]}><cylinderGeometry args={[0.3 * s, 0.35 * s, 3.0 * s, 12]} />{M}</mesh>;
    case 'railing':
    case 'stairRail':
      return (
        <>
          {[-1.0, 0, 1.0].map((x) => (
            <mesh key={x} position={[x * s, 0.5 * s, 0]}><boxGeometry args={[0.08 * s, 1.0 * s, 0.08 * s]} />{M}</mesh>
          ))}
          <mesh position={[0, 1.0 * s, 0]} rotation={propType === 'stairRail' ? [0, 0, 0.15] : [0, 0, 0]}><boxGeometry args={[2.2 * s, 0.08 * s, 0.08 * s]} />{M}</mesh>
        </>
      );
    case 'windowPlaceholder':
      return (
        <>
          <mesh position={[0, 1.2 * s, 0]}><boxGeometry args={[1.4 * s, 1.6 * s, 0.08 * s]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
          <mesh position={[0, 1.2 * s, 0.03 * s]}><boxGeometry args={[1.2 * s, 1.4 * s, 0.04 * s]} /><meshStandardMaterial color={material.color} transparent opacity={0.4} roughness={0.1} metalness={0.2} /></mesh>
        </>
      );
    case 'doorFrame':
      return (
        <>
          {[-0.6, 0.6].map((x) => (
            <mesh key={x} castShadow position={[x * s, 1.1 * s, 0]}><boxGeometry args={[0.15 * s, 2.2 * s, 0.2 * s]} />{M}</mesh>
          ))}
          <mesh castShadow position={[0, 2.25 * s, 0]}><boxGeometry args={[1.35 * s, 0.2 * s, 0.2 * s]} />{M}</mesh>
        </>
      );
    default:
      return <mesh castShadow position={[0, 0.5 * s, 0]}><boxGeometry args={[0.8 * s, 1.0 * s, 0.8 * s]} />{M}</mesh>;
  }
};

// Phase 85 — prefer a real GLB model when one is mapped; otherwise the primitive.
export const PropMesh = (props: PropMeshProps) => {
  const assetId = PROP_MODELS[props.propType];
  const primitive = <PropPrimitive {...props} />;
  return assetId ? <SceneGlbModel assetId={assetId} fallback={primitive} /> : primitive;
};
