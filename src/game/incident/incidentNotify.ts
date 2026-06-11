// A tiny toast bus for "an incident just happened / was missed / resolved". The scenario director calls
// notifyIncident() on those transitions; a HUD can subscribe and show a brief toast. Plain listener array — no
// React, no per-frame work. Ported from the POLI kit fork.
export type IncidentNotifyKind = 'new' | 'missed' | 'resolved';
export interface IncidentNotice { kind: IncidentNotifyKind; name: string; key: number }

type Listener = (n: IncidentNotice) => void;
const listeners: Listener[] = [];
let seq = 0;

export function subscribeIncidentNotify(cb: Listener): () => void {
  listeners.push(cb);
  return () => { const i = listeners.indexOf(cb); if (i >= 0) listeners.splice(i, 1); };
}

export function notifyIncident(kind: IncidentNotifyKind, name: string): void {
  const n: IncidentNotice = { kind, name, key: seq++ };
  for (const cb of listeners) cb(n);
}
