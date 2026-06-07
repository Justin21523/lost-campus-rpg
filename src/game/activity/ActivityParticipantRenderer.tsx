import { Text } from '@react-three/drei';
import { useActivityStore } from '../../stores/activityStore';
import type { ActivityParticipant } from '../../types/activity';

// Phase 77 — stub participant markers (capsule for the player, sphere for AI),
// floating name labels. Real models/animation arrive in a later phase.

function ParticipantStub({ p }: { p: ActivityParticipant }) {
  const pos: [number, number, number] = [p.currentPosition.x, p.currentPosition.y + 0.9, p.currentPosition.z];
  return (
    <group position={pos}>
      <mesh castShadow>
        {p.isControlledByPlayer ? (
          <capsuleGeometry args={[0.4, 0.9, 6, 12]} />
        ) : (
          <sphereGeometry args={[0.55, 16, 16]} />
        )}
        <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.18} />
      </mesh>
      <Text position={[0, 1.1, 0]} fontSize={0.28} color="#ffffff" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000000">
        {p.displayName}
      </Text>
    </group>
  );
}

export function ActivityParticipantRenderer() {
  const active = useActivityStore((s) => s.activeActivity);
  if (!active) return null;
  return (
    <group>
      {active.participants.map((p) => (
        <ParticipantStub key={p.participantId} p={p} />
      ))}
    </group>
  );
}
