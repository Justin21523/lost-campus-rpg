import { useSaveStore } from '../../stores/saveStore';

export function autoSave(): void {
  useSaveStore.getState().saveGame();
}
