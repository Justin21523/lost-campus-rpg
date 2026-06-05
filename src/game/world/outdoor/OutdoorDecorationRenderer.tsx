import type { OutdoorDecoration } from '../../../types/outdoor';
import { DecorationRenderer } from '../DecorationRenderer';

interface OutdoorDecorationRendererProps {
  decorations: OutdoorDecoration[];
}

// Outdoor decorations reuse the shared DecorationRenderer (OutdoorDecoration is a
// DecorationDef), so all existing primitive placeholders are available.
export const OutdoorDecorationRenderer = ({ decorations }: OutdoorDecorationRendererProps) => (
  <DecorationRenderer decorations={decorations} />
);
