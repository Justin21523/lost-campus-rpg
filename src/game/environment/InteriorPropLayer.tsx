import { getPropsForArea } from '../../data/interiorProps';
import { useWorldDebug } from '../debug/useWorldDebug';
import { InteriorPropRenderer } from './InteriorPropRenderer';
import { EditablePlacement, ProxyBox } from '../edit/EditablePlacement';
import { objKey } from '../edit/sceneEditMerge';
import { PropMesh } from './PropFactory';
import { resolvePropMaterial } from './PropMaterialResolver';
import { getEnvironmentTheme } from './environmentTheme';

interface InteriorPropLayerProps {
  areaId: string;
}

// Renders all data-driven detail props for the current area. Mounted in
// AreaRenderer alongside the interior/outdoor renderers.
// Phase 90 — props carry interaction sensors (Rapier), so in Edit Mode we show a
// movable proxy and in normal play render the real prop at its merged position (the
// sensor rides along on the prop's root group).
export const InteriorPropLayer = ({ areaId }: InteriorPropLayerProps) => {
  const props = getPropsForArea(areaId);
  const { showPropLabels, showInteractableProps, showBlockingProps } = useWorldDebug();

  if (props.length === 0) return null;

  return (
    <>
      {props.map((prop) => (
        <EditablePlacement
          key={prop.id}
          objKey={objKey(areaId, 'prop', prop.id)}
          basePosition={prop.position}
          proxy={<ProxyBox size={[1, 1.4, 1]} color="#fcd34d" />}
          editVisual={<PropMesh propType={prop.propType} material={resolvePropMaterial(prop, getEnvironmentTheme(prop.zoneId, prop.themeId))} scale={prop.scale ?? 1} />}
          render={(m) => (
            <InteriorPropRenderer
              prop={{ ...prop, position: m.position }}
              showLabels={showPropLabels}
              showInteractable={showInteractableProps}
              showBlocking={showBlockingProps}
            />
          )}
        />
      ))}
    </>
  );
};
