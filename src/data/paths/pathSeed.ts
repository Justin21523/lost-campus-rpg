import type { PathDefinition } from '../../types/path';
import { SLICE_PATHS } from '../seed/courtyardSlice';

// Seed paths. Phase 8b — ships the courtyard vertical-slice loop (authors still create more in Edit Mode via
// the Paths tab). The editorPathStore persists them to localStorage and round-trips via the 'editorPath' domain.
export const PATH_SEED: PathDefinition[] = [...SLICE_PATHS];
