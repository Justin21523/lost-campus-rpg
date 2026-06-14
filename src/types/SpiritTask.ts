import type { SpiritRole } from './spirit';

// Phase 31 — Spirit dispatch/task profiles (static).

export type SpiritTaskType =
  | 'explore'
  | 'gather'
  | 'patrol'
  | 'escort'
  | 'subjugate'
  | 'investigate'
  | 'delivery'
  | 'guard'
  | 'dailyChore';

export interface SpiritDispatchProfile {
  id: string;
  name: string;
  preferredTaskTypes: SpiritTaskType[];
  successBonusTags: string[];        // tags that boost success rate on a task
  requiredRoles: SpiritRole[];        // roles that unlock special dispatch results
  staminaCostModifier: number;       // multiplier on task stamina cost
  rewardBonusTags: string[];
  notes?: string;
}
