import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';

// Phase 68 — a faint ground ring marking one battle slot. Highlights when the
// slot holds the active actor (amber) or a selectable/selected target (rose).
export type SlotMarkerState = 'idle' | 'active' | 'target';

const STYLE: Record<SlotMarkerState, { color: string; emissive: string; intensity: number; opacity: number }> = {
  idle: { color: '#475569', emissive: '#334155', intensity: 0.2, opacity: 0.45 },
  active: { color: '#fbbf24', emissive: '#f59e0b', intensity: 0.85, opacity: 0.9 },
  target: { color: '#fb7185', emissive: '#e11d48', intensity: 0.85, opacity: 0.9 },
};

export function BattleSlotMarker({
  position,
  state,
  radius = 1,
}: {
  position: [number, number, number];
  state: SlotMarkerState;
  radius?: number;
}) {
  const ref = useRef<Mesh>(null);
  const s = STYLE[state];
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const pulse = state === 'idle' ? 1 : 1 + Math.sin(clock.elapsedTime * 3) * 0.07;
    ref.current.scale.set(pulse, pulse, pulse);
  });
  return (
    <mesh ref={ref} position={[position[0], position[1] + 0.02, position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.82 * radius, 1.05 * radius, 40]} />
      <meshStandardMaterial
        color={s.color}
        emissive={s.emissive}
        emissiveIntensity={s.intensity}
        transparent
        opacity={s.opacity}
      />
    </mesh>
  );
}
