import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Text } from '@react-three/drei';
import { useInteractionStore } from '../../stores/interactionStore';
import type { InteriorProp } from '../../types/interiorProp';
import { getEnvironmentTheme } from './environmentTheme';
import { resolvePropMaterial, propColliderHalfExtents } from './PropMaterialResolver';
import { PropMesh } from './PropFactory';

// PropInteractionBridge: a proximity sensor that targets an existing exploration
// point id (resolved by InteractionHandler's explorationPoint branch on E).
const PropSensor = ({ interactionId, label }: { interactionId: string; label: string }) => {
  const setTarget = useInteractionStore((s) => s.setTarget);
  const clearTarget = useInteractionStore((s) => s.clearTarget);
  return (
    <RigidBody type="fixed" colliders={false}>
      <CuboidCollider
        args={[1.3, 1.3, 1.3]}
        sensor
        onIntersectionEnter={() => setTarget(interactionId, 'explorationPoint', label)}
        onIntersectionExit={() => clearTarget(interactionId)}
      />
    </RigidBody>
  );
};

interface InteriorPropRendererProps {
  prop: InteriorProp;
  showLabels: boolean;
  showInteractable: boolean;
  showBlocking: boolean;
}

export const InteriorPropRenderer = ({
  prop,
  showLabels,
  showInteractable,
  showBlocking,
}: InteriorPropRendererProps) => {
  const theme = getEnvironmentTheme(prop.zoneId, prop.themeId);
  const material = resolvePropMaterial(prop, theme);
  const scale = prop.scale ?? 1;
  const half = propColliderHalfExtents(prop.propType, scale);
  const mesh = <PropMesh propType={prop.propType} material={material} scale={scale} />;

  return (
    <group position={prop.position} rotation={prop.rotation}>
      {prop.blocksMovement ? (
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={half} position={[0, half[1], 0]} />
          {mesh}
        </RigidBody>
      ) : (
        mesh
      )}

      {prop.isInteractable && prop.interactionId && (
        <PropSensor interactionId={prop.interactionId} label={prop.debugLabel ?? 'Search'} />
      )}

      {showInteractable && prop.isInteractable && (
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.8, 1.05, 20]} />
          <meshBasicMaterial color="#fcd34d" transparent opacity={0.7} />
        </mesh>
      )}
      {showBlocking && prop.blocksMovement && (
        <mesh position={[0, half[1], 0]}>
          <boxGeometry args={[half[0] * 2, half[1] * 2, half[2] * 2]} />
          <meshBasicMaterial color="#ef4444" wireframe transparent opacity={0.5} />
        </mesh>
      )}
      {showLabels && prop.debugLabel && (
        <Text
          position={[0, half[1] * 2 + 0.5, 0]}
          fontSize={0.25}
          color="white"
          outlineWidth={0.02}
          outlineColor="#000"
          anchorX="center"
          anchorY="middle"
        >
          {prop.debugLabel}
        </Text>
      )}
    </group>
  );
};
