import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import type { Group } from 'three';
import { useSpiritTeamStore } from '../../stores/spiritTeamStore';
import { useSpiritRosterStore } from '../../stores/spiritRosterStore';
import { usePlayerStore } from '../../stores/playerStore';
import { SpiritRenderer } from './SpiritRenderer';

// Phase 35 — the companion-slot spirit follows the player as a small stub.
export const CompanionFollower = () => {
  const companionId = useSpiritTeamStore((s) => s.team.companion);
  const ref = useRef<Group>(null);
  const target = useRef(new Vector3());

  useFrame((_, delta) => {
    if (!ref.current) return;
    const pos = usePlayerStore.getState().position;
    if (!pos) return;
    target.current.set(pos.x - 1.6, 0.8, pos.z - 1.6);
    ref.current.position.lerp(target.current, Math.min(1, delta * 3));
  });

  if (!companionId) return null;
  const inst = useSpiritRosterStore.getState().getInstance(companionId);
  if (!inst) return null;

  return (
    <group ref={ref}>
      <SpiritRenderer spiritId={inst.spiritId} purpose="companion" showLabel={false} />
    </group>
  );
};
