import { createContext, useContext } from 'react';

// Phase 52 — when the Phase 51 preview renderers are reused to render an applied
// pack inside the live world, they run in "runtime" mode: debug wireframes/bounds
// are suppressed and visibility no longer depends on the preview overlay toggles.
export interface GeneratedRenderMode {
  runtime: boolean;
}

export const GeneratedRenderContext = createContext<GeneratedRenderMode>({ runtime: false });

export const useGeneratedRenderMode = () => useContext(GeneratedRenderContext);
