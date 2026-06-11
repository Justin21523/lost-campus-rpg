import type { IncidentDefinition } from '../../types/incident';

// Seed incidents. Empty by default — authors create incidents in Edit Mode via the 🚨 Incidents tab, which
// drops a gizmo-movable spawn marker in the current area. The editorIncidentStore persists them to
// localStorage and round-trips through the editor content registry (domain 'editorIncident').
export const INCIDENT_SEED: IncidentDefinition[] = [];
