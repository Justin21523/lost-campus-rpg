import { Text } from '@react-three/drei';
import type { ResolvedYokaiVisual } from './YokaiModelResolver';

interface YokaiLabelProps {
  visual: ResolvedYokaiVisual;
  discovered?: boolean;
  isBoss?: boolean;
}

// Phase 33 — floating name label for a yokai stub.
export const YokaiLabel = ({ visual, discovered = false, isBoss = false }: YokaiLabelProps) => (
  <Text
    position={[0, 0.7 * visual.scale + (isBoss ? 0.5 : 0.2), 0]}
    fontSize={isBoss ? 0.34 : 0.25}
    color={discovered ? '#6b7280' : isBoss ? '#fca5a5' : 'white'}
    outlineWidth={0.015}
    outlineColor="#000000"
    anchorX="center"
    anchorY="middle"
  >
    {discovered ? `${visual.label} ✓` : visual.label}
  </Text>
);
