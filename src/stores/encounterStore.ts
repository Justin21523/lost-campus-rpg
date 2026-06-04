import { create } from 'zustand';
import { BattlePhase } from '../types/encounter';

interface EncounterState {
  isInEncounter: boolean;
  currentEnemyId: string | null;
  battlePhase: BattlePhase;
  startEncounter: (enemyId: string) => void;
  endEncounter: (phase: 'Victory' | 'Fled' | 'Defeat') => void;
  nextTurn: () => void;
}

export const useEncounterStore = create<EncounterState>((set, get) => ({
  isInEncounter: false,
  currentEnemyId: null,
  battlePhase: 'None',
  
  startEncounter: (enemyId) => set({ 
    isInEncounter: true, 
    currentEnemyId: enemyId, 
    battlePhase: 'PlayerTurn' 
  }),
  
  endEncounter: (phase) => set({ 
    isInEncounter: false, 
    currentEnemyId: null, 
    battlePhase: phase === 'Victory' ? 'Victory' : phase === 'Fled' ? 'Fled' : 'Defeat' 
    // Note: In a real game, phase would reset to 'None' after a short delay or scene transition
  }),

  nextTurn: () => {
    const { battlePhase } = get();
    if (battlePhase === 'PlayerTurn') {
      set({ battlePhase: 'EnemyTurn' });
      // Simulate enemy turn delay
      setTimeout(() => {
        // For prototype, enemy turn just loops back or ends. Let's make it a simple win for now if attacked.
        set({ battlePhase: 'Victory' }); 
      }, 1000);
      }
  }
}));