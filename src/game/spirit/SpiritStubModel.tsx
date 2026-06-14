import type { ResolvedModelType, ResolvedSpiritVisual } from './SpiritModelResolver';

// Phase 33 — renders the primitive stub for a resolved spirit visual.
// Pure visual: no physics, no model loading. Geometry is chosen by modelType.

const StubGeometry = ({ modelType, s }: { modelType: ResolvedModelType; s: number }) => {
  switch (modelType) {
    case 'capsule':
      return <capsuleGeometry args={[0.4 * s, 0.9 * s, 4, 12]} />;
    case 'box':
      return <boxGeometry args={[0.7 * s, 0.7 * s, 0.7 * s]} />;
    case 'cone':
      return <coneGeometry args={[0.45 * s, 0.95 * s, 12]} />;
    case 'customStub':
      return <octahedronGeometry args={[0.5 * s, 0]} />;
    case 'sphere':
    default:
      return <sphereGeometry args={[0.4 * s, 16, 16]} />;
  }
};

export const SpiritStubModel = ({ visual }: { visual: ResolvedSpiritVisual }) => {
  const s = visual.scale;
  const cast = visual.shadowMode === 'cast' || visual.shadowMode === 'both';
  const receive = visual.shadowMode === 'receive' || visual.shadowMode === 'both';

  return (
    <group>
      <mesh castShadow={cast} receiveShadow={receive}>
        <StubGeometry modelType={visual.modelType} s={s} />
        <meshStandardMaterial
          color={visual.color}
          emissive={visual.color}
          emissiveIntensity={visual.emissiveIntensity}
          transparent
          opacity={visual.opacity}
          roughness={0.6}
        />
      </mesh>

      {visual.marker === 'boss' && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45 * s, 0]}>
          <ringGeometry args={[0.7 * s, 0.95 * s, 28]} />
          <meshBasicMaterial color="#f87171" transparent opacity={0.8} />
        </mesh>
      )}
      {visual.marker === 'rare' && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.7 * s, 0]}>
          <ringGeometry args={[0.45 * s, 0.6 * s, 24]} />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.85} />
        </mesh>
      )}
      {visual.marker === 'companion' && (
        <mesh position={[0, 0.85 * s, 0]}>
          <sphereGeometry args={[0.08 * s, 8, 8]} />
          <meshBasicMaterial color="#22d3ee" />
        </mesh>
      )}
    </group>
  );
};
