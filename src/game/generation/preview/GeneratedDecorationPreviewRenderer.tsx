import { Text } from '@react-three/drei';
import type { GeneratedDecorationDraft } from '../../../types/generatedWorld';

// Phase 51 — small cylinder placeholder for a generated decoration prop.
export const GeneratedDecorationPreviewRenderer = ({
  decoration,
}: {
  decoration: GeneratedDecorationDraft;
}) => {
  const [x, y, z] = decoration.position;
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.4, 0.8, 8]} />
        <meshStandardMaterial color={decoration.interactable ? '#34d399' : '#a8a29e'} />
      </mesh>
      <Text
        position={[0, 1.2, 0]}
        fontSize={0.28}
        color="#d6d3d1"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.012}
        outlineColor="#000000"
      >
        {decoration.label}
      </Text>
    </group>
  );
};
