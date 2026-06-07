import { Suspense } from 'react';
import { Text } from '@react-three/drei';
import { useActivityStore } from '../../stores/activityStore';
import type { ActivityParticipant } from '../../types/activity';
import { YokaiGlbModel } from '../yokai/YokaiGlbModel';
import { getYokaiDefinition } from '../../data/yokaiDefinitions';
import { getYokaiModelProfile } from '../../data/yokaiModelProfiles';
import { useYokaiRosterStore } from '../../stores/yokaiRosterStore';

// Phase 77 / Phase 102 — participant markers. Each participant (player, AI opponents, enemies)
// now renders its yokai's real GLB model when one is available; otherwise it falls back to a
// coloured stub (capsule for the player, sphere for AI).

// Resolve a participant → its yokai's GLB asset id (or null when there is no ready model).
function participantModelAssetId(p: ActivityParticipant): string | null {
  let yokaiId = p.yokaiDefinitionId;
  if (!yokaiId && p.yokaiInstanceId) yokaiId = useYokaiRosterStore.getState().getInstance(p.yokaiInstanceId)?.yokaiId;
  if (!yokaiId) return null;
  const def = getYokaiDefinition(yokaiId);
  if (!def) return null;
  const prof = getYokaiModelProfile(def.modelProfileId);
  return prof?.modelStatus === 'ready' && prof.modelAssetId ? prof.modelAssetId : null;
}

function Stub({ p }: { p: ActivityParticipant }) {
  return (
    <mesh position={[0, 0.9, 0]} castShadow>
      {p.isControlledByPlayer ? <capsuleGeometry args={[0.4, 0.9, 6, 12]} /> : <sphereGeometry args={[0.55, 16, 16]} />}
      <meshStandardMaterial color={p.color} emissive={p.color} emissiveIntensity={0.18} />
    </mesh>
  );
}

function ParticipantMarker({ p }: { p: ActivityParticipant }) {
  const assetId = participantModelAssetId(p);
  const pos: [number, number, number] = [p.currentPosition.x, p.currentPosition.y, p.currentPosition.z];
  return (
    <group position={pos}>
      {assetId
        ? <Suspense fallback={<Stub p={p} />}><YokaiGlbModel assetId={assetId} motion="idle" /></Suspense>
        : <Stub p={p} />}
      <Text position={[0, 2, 0]} fontSize={0.28} color="#ffffff" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000000">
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
        <ParticipantMarker key={p.participantId} p={p} />
      ))}
    </group>
  );
}
