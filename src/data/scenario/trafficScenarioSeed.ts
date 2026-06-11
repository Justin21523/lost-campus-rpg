import type { IncidentScenarioDefinition } from '../../types/trafficIncident';

// Seed traffic-incident scenarios. Empty by default — authors create them in Edit Mode via the 🎬 Scenarios
// tab. The editorTrafficScenarioStore persists them and round-trips via the content registry (domain
// 'editorTrafficScenario').
export const TRAFFIC_SCENARIO_SEED: IncidentScenarioDefinition[] = [];
