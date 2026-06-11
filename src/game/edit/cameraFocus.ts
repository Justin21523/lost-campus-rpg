// "Focus the edit camera here" bus. Editor 🎯 buttons and add-actions call focusCameraOn(pos); an edit-mode
// camera can pan its OrbitControls target to that point so a selected / newly-added object jumps into view
// with its gizmo ready. Plain module object, mutated outside React. (Consumer wiring optional — until an
// edit camera reads `cameraFocus`, focusCameraOn is a harmless no-op that just records the last target.)
export const cameraFocus = { x: 0, y: 0, z: 0, fireId: 0 };

export function focusCameraOn(x: number, y: number, z: number): void {
  cameraFocus.x = x; cameraFocus.y = y; cameraFocus.z = z; cameraFocus.fireId += 1;
}
