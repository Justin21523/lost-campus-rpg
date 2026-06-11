import type { PathDefinition } from '../../types/path';

// Seed paths. Empty by default in this project — authors create paths in Edit Mode via the Paths tab
// (+ Add Path), which drops two draggable nodes in the current area. The editorPathStore persists them
// to localStorage and round-trips through the editor content registry (domain 'editorPath').
export const PATH_SEED: PathDefinition[] = [];
