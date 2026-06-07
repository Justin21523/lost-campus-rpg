import { Text } from '@react-three/drei';
import { useWorldDebug } from '../../debug/useWorldDebug';
import type { Landmark } from '../../../types/outdoor';
import { SceneGlbModel } from '../SceneGlbModel';
import { LANDMARK_MODELS } from '../../../data/sceneModelRegistry';
import { EditableScenery } from '../../edit/EditableScenery';
import { objKey } from '../../edit/sceneEditMerge';

const LandmarkPrimitive = ({ kind, color, scale }: { kind: Landmark['kind']; color: string; scale: number }) => {
  switch (kind) {
    case 'torii':
      return (
        <>
          <mesh castShadow position={[-1.6 * scale, 1.8 * scale, 0]}>
            <cylinderGeometry args={[0.22 * scale, 0.26 * scale, 3.6 * scale, 10]} />
            <meshStandardMaterial color={color} />
          </mesh>
          <mesh castShadow position={[1.6 * scale, 1.8 * scale, 0]}>
            <cylinderGeometry args={[0.22 * scale, 0.26 * scale, 3.6 * scale, 10]} />
            <meshStandardMaterial color={color} />
          </mesh>
          <mesh castShadow position={[0, 3.7 * scale, 0]}>
            <boxGeometry args={[4.2 * scale, 0.34 * scale, 0.3 * scale]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </>
      );
    case 'tower':
      return (
        <mesh castShadow position={[0, 4 * scale, 0]}>
          <boxGeometry args={[2 * scale, 8 * scale, 2 * scale]} />
          <meshStandardMaterial color={color} roughness={0.9} />
        </mesh>
      );
    case 'statue':
      return (
        <>
          <mesh castShadow position={[0, 0.5 * scale, 0]}>
            <boxGeometry args={[1.4 * scale, 1 * scale, 1.4 * scale]} />
            <meshStandardMaterial color="#9ca3af" roughness={1} />
          </mesh>
          <mesh castShadow position={[0, 1.8 * scale, 0]}>
            <capsuleGeometry args={[0.4 * scale, 1 * scale, 4, 8]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </>
      );
    case 'sign':
      return (
        <>
          <mesh position={[0, 1 * scale, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 2 * scale, 6]} />
            <meshStandardMaterial color="#78350f" />
          </mesh>
          <mesh castShadow position={[0, 2.2 * scale, 0]}>
            <boxGeometry args={[2 * scale, 0.9 * scale, 0.1 * scale]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </>
      );
    case 'gate_arch':
      return (
        <>
          <mesh castShadow position={[-2.4 * scale, 2.4 * scale, 0]}>
            <boxGeometry args={[0.6 * scale, 4.8 * scale, 0.8 * scale]} />
            <meshStandardMaterial color={color} />
          </mesh>
          <mesh castShadow position={[2.4 * scale, 2.4 * scale, 0]}>
            <boxGeometry args={[0.6 * scale, 4.8 * scale, 0.8 * scale]} />
            <meshStandardMaterial color={color} />
          </mesh>
          <mesh castShadow position={[0, 5 * scale, 0]}>
            <boxGeometry args={[5.4 * scale, 0.8 * scale, 0.8 * scale]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </>
      );
    case 'lighthouse':
      return (
        <>
          <mesh castShadow position={[0, 3 * scale, 0]}>
            <cylinderGeometry args={[1 * scale, 1.4 * scale, 6 * scale, 14]} />
            <meshStandardMaterial color={color} roughness={0.85} />
          </mesh>
          <mesh position={[0, 6.4 * scale, 0]}>
            <sphereGeometry args={[0.7 * scale, 12, 12]} />
            <meshStandardMaterial color="#fde047" emissive="#fde047" emissiveIntensity={0.9} />
          </mesh>
        </>
      );
    default:
      return null;
  }
};

// Phase 85 — prefer a real GLB model when one is mapped; otherwise the primitive.
const LandmarkMesh = (props: { kind: Landmark['kind']; color: string; scale: number }) => {
  const assetId = LANDMARK_MODELS[props.kind];
  const primitive = <LandmarkPrimitive {...props} />;
  return assetId ? <SceneGlbModel assetId={assetId} fallback={primitive} /> : primitive;
};

interface LandmarkRendererProps {
  areaId: string;
  landmarks: Landmark[];
}

export const LandmarkRenderer = ({ areaId, landmarks }: LandmarkRendererProps) => {
  const { showLandmarks } = useWorldDebug();
  return (
    <>
      {landmarks.map((l) => (
        <EditableScenery
          key={l.id}
          objKey={objKey(areaId, 'landmark', l.id)}
          base={{ position: l.position, rotation: [0, 0, 0], scale: 1 }}
        >
          <LandmarkMesh kind={l.kind} color={l.color ?? '#b45309'} scale={l.scale ?? 1} />
          {showLandmarks && l.label && (
            <Text
              position={[0, 7, 0]}
              fontSize={0.6}
              color="white"
              outlineWidth={0.03}
              outlineColor="#000"
              anchorX="center"
              anchorY="middle"
            >
              {l.label}
            </Text>
          )}
        </EditableScenery>
      ))}
    </>
  );
};
