import type { IncidentScenarioDefinition } from '../../types/trafficIncident';
import { SLICE_SCENARIOS } from '../seed/courtyardSlice';

// Seed traffic-incident scenarios. Phase 8b — ships the courtyard vertical-slice incident (authors add more in
// Edit Mode via the 🎬 Scenarios tab; turn the Director ON to spawn). Round-trips via 'editorTrafficScenario'.
export const TRAFFIC_SCENARIO_SEED: IncidentScenarioDefinition[] = [...SLICE_SCENARIOS];
