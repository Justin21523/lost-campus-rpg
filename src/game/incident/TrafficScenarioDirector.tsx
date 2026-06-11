import { useEffect } from 'react';
import { tick } from './trafficIncidentRunner';

// Drives the traffic-incident scenario runner once per second (advances active scenarios' timelines, resolves
// them, and — when the director is enabled — auto-spawns new ones). Mounted once at the app root (non-visual).
// Runs regardless of the auto-spawn toggle so manually-triggered (▶) scenarios still advance + resolve.
export const TrafficScenarioDirector = () => {
  useEffect(() => {
    const id = setInterval(() => { try { tick(); } catch (e) { console.error('[trafficScenario] tick failed', e); } }, 1000);
    return () => clearInterval(id);
  }, []);
  return null;
};
