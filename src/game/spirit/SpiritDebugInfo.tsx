import { Text } from '@react-three/drei';
import { useWorldDebug } from '../debug/useWorldDebug';
import type { ResolvedSpiritVisual, SpiritVisualPurpose } from './SpiritModelResolver';

interface SpiritDebugInfoProps {
  visual: ResolvedSpiritVisual;
  purpose: SpiritVisualPurpose;
}

// Phase 33 — debug overlay (modelStatus / type / purpose). Gated by World Debug.
export const SpiritDebugInfo = ({ visual, purpose }: SpiritDebugInfoProps) => {
  const { showSpiritDebug } = useWorldDebug();
  if (!showSpiritDebug) return null;
  return (
    <Text
      position={[0, -0.6 * visual.scale, 0]}
      fontSize={0.16}
      color="#a78bfa"
      outlineWidth={0.012}
      outlineColor="#000000"
      anchorX="center"
      anchorY="middle"
    >
      {`${purpose} · ${visual.modelType} · ${visual.modelStatus}`}
    </Text>
  );
};
