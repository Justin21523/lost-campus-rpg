import type { OutdoorExplorationPoint } from '../../../types/outdoor';
import { ExplorationPointTrigger } from '../ExplorationPointTrigger';

interface OutdoorExplorationPointRendererProps {
  points: OutdoorExplorationPoint[];
}

// Outdoor exploration points reuse ExplorationPointTrigger (flag-based discovered
// state / save support). InteractionHandler resolves them via
// getOutdoorExplorationPoints().
export const OutdoorExplorationPointRenderer = ({ points }: OutdoorExplorationPointRendererProps) => (
  <>
    {points.map((point) => (
      <ExplorationPointTrigger key={point.id} point={point} />
    ))}
  </>
);
