import type { YokaiRole } from './yokai';

// Phase 31 — Yokai dispatch/task profiles (static).

export type YokaiTaskType =
  | 'explore'
  | 'gather'
  | 'patrol'
  | 'escort'
  | 'subjugate'
  | 'investigate'
  | 'delivery'
  | 'guard'
  | 'dailyChore';

export interface YokaiDispatchProfile {
  id: string;
  name: string;
  preferredTaskTypes: YokaiTaskType[];
  successBonusTags: string[];        // tags that boost success rate on a task
  requiredRoles: YokaiRole[];        // roles that unlock special dispatch results
  staminaCostModifier: number;       // multiplier on task stamina cost
  rewardBonusTags: string[];
  notes?: string;
}
