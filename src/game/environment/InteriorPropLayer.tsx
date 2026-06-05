import { getPropsForArea } from '../../data/interiorProps';
import { useWorldDebug } from '../debug/useWorldDebug';
import { InteriorPropRenderer } from './InteriorPropRenderer';

interface InteriorPropLayerProps {
  areaId: string;
}

// Renders all data-driven detail props for the current area. Mounted in
// AreaRenderer alongside the interior/outdoor renderers.
export const InteriorPropLayer = ({ areaId }: InteriorPropLayerProps) => {
  const props = getPropsForArea(areaId);
  const { showPropLabels, showInteractableProps, showBlockingProps } = useWorldDebug();

  if (props.length === 0) return null;

  return (
    <>
      {props.map((prop) => (
        <InteriorPropRenderer
          key={prop.id}
          prop={prop}
          showLabels={showPropLabels}
          showInteractable={showInteractableProps}
          showBlocking={showBlockingProps}
        />
      ))}
    </>
  );
};
