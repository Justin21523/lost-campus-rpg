// Phase 32 — small helper to download any JSON-serializable value as a file.
// No external libraries; uses a Blob + object URL + temporary anchor.
export function downloadJson(filename: string, data: unknown): void {
  try {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  } catch (e) {
    console.error('[exportJson] download failed:', e);
  }
}
