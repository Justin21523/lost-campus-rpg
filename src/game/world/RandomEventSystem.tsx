import { useEffect, useRef } from 'react';
import { usePlayerStore } from '../../stores/playerStore';
import { useRandomEventStore } from '../../stores/randomEventStore';

const DISTANCE_EVENT_INTERVAL = 50;

// Non-visual driver: rolls zoneEnter random events on area change,
// and explorationPoint events every 50 world units of travel.
export const RandomEventSystem = () => {
  const areaId = usePlayerStore((s) => s.currentAreaId);
  const distanceTraveled = usePlayerStore((s) => s.distanceTraveled);
  const lastEventDistanceRef = useRef(0);

  useEffect(() => {
    useRandomEventStore.getState().tryTrigger('zoneEnter', { zoneId: areaId });
  }, [areaId]);

  useEffect(() => {
    if (distanceTraveled - lastEventDistanceRef.current >= DISTANCE_EVENT_INTERVAL) {
      lastEventDistanceRef.current = distanceTraveled;
      useRandomEventStore.getState().tryTrigger('explorationPoint', { zoneId: areaId });
    }
  }, [distanceTraveled, areaId]);

  return null;
};
