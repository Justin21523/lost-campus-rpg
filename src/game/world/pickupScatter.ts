// Deterministic boost-pickup scatter for an area (shared by PickupLayer). Ported from the POLI kit fork;
// POLI's per-area `getEffectiveAreaSize` (bound to its editorWorldStore) is replaced by a constant
// half-extent here, matching this fork's collectibleScatter.
const AREA_HALF = 40; // pickups scatter within ±AREA_HALF of the area origin

const rand = (n: number): number => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function computePickupPositions(areaId: string, count: number, spread: number): [number, number, number][] {
  const lim = Math.max(4, Math.min(spread, AREA_HALF - 4));
  let h = 0;
  for (let i = 0; i < areaId.length; i++) h = (h * 31 + areaId.charCodeAt(i)) >>> 0;
  const out: [number, number, number][] = [];
  for (let i = 0; i < count; i++) {
    const x = (rand(h + i * 2 + 1) - 0.5) * 2 * lim;
    const z = (rand(h + i * 2 + 2) - 0.5) * 2 * lim;
    out.push([Math.round(x), 0, Math.round(z)]);
  }
  return out;
}
