import { useWorldDebug } from '../../debug/useWorldDebug';
import type { RoadNetwork } from '../../../types/outdoor';

interface RoadNetworkRendererProps {
  roads: RoadNetwork;
  color: string;
}

// Draws each road segment as a dark flat box between two path nodes. Supports
// diagonal segments via rotation; width >= 5.
export const RoadNetworkRenderer = ({ roads, color }: RoadNetworkRendererProps) => {
  const { showRoads } = useWorldDebug();
  const nodeMap = new Map(roads.nodes.map((n) => [n.id, n.position] as const));

  return (
    <>
      {roads.segments.map((s) => {
        const a = nodeMap.get(s.fromNodeId);
        const b = nodeMap.get(s.toNodeId);
        if (!a || !b) return null;
        const dx = b[0] - a[0];
        const dz = b[2] - a[2];
        const len = Math.hypot(dx, dz);
        const angle = Math.atan2(dz, dx);
        const width = s.width ?? 5;
        const mid: [number, number, number] = [
          (a[0] + b[0]) / 2,
          (a[1] + b[1]) / 2 + 0.04,
          (a[2] + b[2]) / 2,
        ];
        return (
          <mesh key={s.id} position={mid} rotation={[0, -angle, 0]} receiveShadow>
            <boxGeometry args={[len, 0.08, width]} />
            <meshStandardMaterial color={s.color ?? color} roughness={0.95} />
          </mesh>
        );
      })}
      {showRoads &&
        roads.nodes.map((n) => (
          <mesh key={n.id} position={[n.position[0], n.position[1] + 0.4, n.position[2]]}>
            <sphereGeometry args={[0.4, 8, 8]} />
            <meshBasicMaterial color="#fcd34d" />
          </mesh>
        ))}
    </>
  );
};
