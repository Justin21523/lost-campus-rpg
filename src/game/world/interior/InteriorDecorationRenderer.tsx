import type { InteriorDecoration } from '../../../types/interior';
import { DecorationRenderer } from '../DecorationRenderer';

interface InteriorDecorationRendererProps {
  areaId: string;
  decorations: InteriorDecoration[];
}

// Indoor decorations reuse the shared DecorationRenderer (InteriorDecoration
// extends DecorationDef), so all existing primitive placeholders are available.
export const InteriorDecorationRenderer = ({ areaId, decorations }: InteriorDecorationRendererProps) => (
  <DecorationRenderer areaId={areaId} decorations={decorations} />
);
