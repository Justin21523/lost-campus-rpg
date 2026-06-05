import type { IndoorExplorationPoint } from '../../../types/interior';
import { ExplorationPointTrigger } from '../ExplorationPointTrigger';

interface IndoorExplorationPointRendererProps {
  points: IndoorExplorationPoint[];
}

// Indoor exploration points reuse the existing ExplorationPointTrigger (and its
// flag-based discovered state / save support). InteractionHandler resolves them
// via getInteriorExplorationPoints().
export const IndoorExplorationPointRenderer = ({ points }: IndoorExplorationPointRendererProps) => (
  <>
    {points.map((point) => (
      <ExplorationPointTrigger key={point.id} point={point} />
    ))}
  </>
);
