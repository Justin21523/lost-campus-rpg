import { useEffect } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { useRandomEventStore } from '../../stores/randomEventStore';

// Non-visual driver: rolls zoneEnter random events whenever the player's area changes.
export const RandomEventSystem = () => {
  const areaId = usePlayerStore((s) => s.currentAreaId);

  useEffect(() => {
    useRandomEventStore.getState().tryTrigger('zoneEnter', { zoneId: areaId });
  }, [areaId]);

  return null;
};
