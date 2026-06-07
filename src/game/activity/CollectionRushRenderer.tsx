import { useActivityStore } from '../../stores/activityStore';
import type { Collectible } from '../../types/activityCollection';

// Phase 80 — stub collectibles for a running collection rush. Friendlies are
// drawn by the Phase 77 ActivityParticipantRenderer (their currentPosition
// updates each tick); this only renders the items.

function Gem({ item }: { item: Collectible }) {
  if (item.collected) return null;
  return (
    <mesh position={[item.position.x, 0.5, item.position.z]} rotation={[0.4, 0.4, 0]} castShadow>
      {item.kind === 'trap' ? (
        <boxGeometry args={[0.5, 0.5, 0.5]} />
      ) : item.kind === 'bonusTime' ? (
        <octahedronGeometry args={[0.4, 0]} />
      ) : (
        <icosahedronGeometry args={[0.4, 0]} />
      )}
      <meshStandardMaterial color={item.color} emissive={item.color} emissiveIntensity={0.45} />
    </mesh>
  );
}

export function CollectionRushRenderer() {
  const active = useActivityStore((s) => s.activeActivity);
  if (!active || !active.collectionState) return null;
  return (
    <group>
      {active.collectionState.items.map((it) => (
        <Gem key={it.id} item={it} />
      ))}
    </group>
  );
}
