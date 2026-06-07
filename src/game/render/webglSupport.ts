// Phase 105 (perf) — probe whether the browser can currently create a WebGL context. Returns false
// when WebGL is unavailable OR the tab is in the "Web page caused context loss and was blocked"
// state (Chrome refuses new contexts after too many were created/lost). The probe context is freed
// immediately so it doesn't consume a slot. Used to render a graceful "reload" screen instead of
// letting R3F throw an uncaught error while mounting <Canvas>.
export function canCreateWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}
