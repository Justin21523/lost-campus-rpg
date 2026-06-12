import type { BoostPadConfig } from '../../types/boostPad';

// Seed boost pads. Empty by default — authors place them in Edit Mode (⚡ Boost Pads tab). Persisted by
// editorBoostPadStore; round-trips via the content registry (domain 'editorBoostPad').
export const BOOST_PAD_SEED: BoostPadConfig[] = [];
