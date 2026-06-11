import type { VehicleDefinition, TrafficSignalDef, RoadPath } from '../../types/traffic';

// Seed traffic. Empty by default — authors create roads/vehicles/signals/crosswalks in Edit Mode via the 🚦
// Traffic tab. The editorTrafficStore persists them to localStorage and round-trips through the content
// registry (domain 'editorTraffic').
export const VEHICLE_SEED: VehicleDefinition[] = [];
export const SIGNAL_SEED: TrafficSignalDef[] = [];
export const ROAD_SEED: RoadPath[] = [];
