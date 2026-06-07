import type { ReactNode } from 'react';
import { useCharacterCull } from './useCharacterCull';

type Vec3 = [number, number, number];

// Phase 105 (perf) — wraps one character. Stays mounted as a cheap distance probe, but only renders
// its (heavy, GLB-cloning) children when the character is within the cull distance AND the global
// animated-character budget. Distant / over-budget characters render `fallback` (default nothing),
// so they cost almost nothing and pop back in when the player approaches.
export const CullGate = ({ id, position, children, fallback = null }: {
  id: string;
  position: Vec3;
  children: ReactNode;
  fallback?: ReactNode;
}) => {
  const active = useCharacterCull(id, position);
  return <>{active ? children : fallback}</>;
};
