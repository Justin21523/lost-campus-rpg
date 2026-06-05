import type { InteriorDecoration } from '../../../types/interior';
import { DecorationRenderer } from '../DecorationRenderer';

interface InteriorDecorationRendererProps {
  decorations: InteriorDecoration[];
}

// Indoor decorations reuse the shared DecorationRenderer (InteriorDecoration
// extends DecorationDef), so all existing primitive placeholders are available.
export const InteriorDecorationRenderer = ({ decorations }: InteriorDecorationRendererProps) => (
  <DecorationRenderer decorations={decorations} />
);
