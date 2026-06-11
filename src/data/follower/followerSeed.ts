import type { PathFollowerDef } from '../../types/pathFollower';

// Seed followers. Empty by default — authors create them in Edit Mode (Paths tab → Followers), choosing a
// Phase-1 path to ride. The editorPathFollowerStore persists them and round-trips via the content registry
// (domain 'editorPathFollower').
export const FOLLOWER_SEED: PathFollowerDef[] = [];
