// Phase 87 — launch the Blender-like Model Studio in its own window via a hash route.

export const STUDIO_HASH = '#/studio';

export function isStudioRoute(): boolean {
  return typeof window !== 'undefined' && window.location.hash.startsWith(STUDIO_HASH);
}

/** Open the full-window editor in a new window/tab (same origin → shares localStorage). */
export function openModelStudioWindow(): void {
  const url = `${window.location.origin}${window.location.pathname}${STUDIO_HASH}`;
  const win = window.open(url, 'lost-yokai-model-studio', 'width=1500,height=950');
  // If the pop-up was blocked, fall back to navigating the current tab.
  if (!win) window.location.href = url;
}
