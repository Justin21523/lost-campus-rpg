import { Text } from '@react-three/drei';
import type { GeneratedTravelGateDraft } from '../../../types/generatedWorld';
import { useWorldPreviewStore } from '../../../stores/worldPreviewStore';

// Phase 51 — glowing torus marking a travel gate, labelled "from → to".
export const GeneratedTravelGatePreviewRenderer = ({
  gate,
}: {
  gate: GeneratedTravelGateDraft;
}) => {
  const show = useWorldPreviewStore((s) => s.overlays.travelGates);
  if (!show) return null;
  const [x, y, z] = gate.position;

  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 1.4, 0]}>
        <torusGeometry args={[1, 0.18, 12, 24]} />
        <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={0.6} />
      </mesh>
      <Text
        position={[0, 3, 0]}
        fontSize={0.34}
        color="#a5f3fc"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.015}
        outlineColor="#000000"
      >
        {`⇄ ${gate.label}`}
      </Text>
      <Text
        position={[0, 2.5, 0]}
        fontSize={0.24}
        color="#67e8f9"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.012}
        outlineColor="#000000"
      >
        {`${gate.fromZoneId} → ${gate.toZoneId}`}
      </Text>
    </group>
  );
};
