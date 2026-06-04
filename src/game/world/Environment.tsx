import { usePlayerStore } from '../../stores/playerStore';
import { SEED_AREAS } from '../../data/areas';
import { AREA_CONTENT_DEFS } from '../../data/areaDefs';
import { AreaRenderer } from './AreaRenderer';

export const Environment = () => {
  const currentAreaId = usePlayerStore((state) => state.currentAreaId);
  const def = AREA_CONTENT_DEFS.find((d) => d.areaId === currentAreaId);
  const area = SEED_AREAS.find((a) => a.id === currentAreaId);

  return (
    <group key={currentAreaId}>
      {def && area && <AreaRenderer def={def} areaName={area.name} />}
    </group>
  );
};
