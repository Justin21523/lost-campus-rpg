import { Text } from '@react-three/drei';
import { useActivityStore } from '../../stores/activityStore';
import { getHideSeekConfig } from '../../data/hideSeekActivities';
import { getActivityDefinition } from '../../data/activities';
import type { HiddenTarget } from '../../types/activityHideSeek';

// Phase 80 — hide & seek target markers. Hidden targets render as a faint marker;
// once found they brighten with a ✓ label. (Proximity reveal is communicated via
// the HUD hint text, driven by the real player's position.)

function TargetMarker({ t, hintRadius }: { t: HiddenTarget; hintRadius: number }) {
  const color = t.found ? '#34d399' : '#64748b';
  return (
    <group position={[t.position.x, 0, t.position.z]}>
      {/* faint reveal ring */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[hintRadius - 0.3, hintRadius, 40]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.15} transparent opacity={t.found ? 0.25 : 0.08} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.6, 0]}>
        <octahedronGeometry args={[t.found ? 0.5 : 0.3, 0]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={t.found ? 0.6 : 0.15} transparent opacity={t.found ? 1 : 0.45} />
      </mesh>
      {t.found && (
        <Text position={[0, 1.3, 0]} fontSize={0.28} color="#bbf7d0" anchorX="center" anchorY="middle" outlineWidth={0.02} outlineColor="#000000">
          {`✓ ${t.name}`}
        </Text>
      )}
    </group>
  );
}

export function HideSeekRenderer() {
  const active = useActivityStore((s) => s.activeActivity);
  if (!active || !active.hideSeekState) return null;
  const def = getActivityDefinition(active.definitionId);
  const config = def?.hideSeekConfigId ? getHideSeekConfig(def.hideSeekConfigId) : undefined;
  const hintRadius = config?.hintRadius ?? 6;
  return (
    <group>
      {active.hideSeekState.targets.map((t) => (
        <TargetMarker key={t.id} t={t} hintRadius={hintRadius} />
      ))}
    </group>
  );
}
