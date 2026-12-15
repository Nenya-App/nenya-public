// What the coach's server says it offers (GET /api/coach?modes): whether the provider picker is on, and which services a visitor may choose between.
// Asked once per page load and shared. Nothing about the visitor is sent.
import { useEffect, useState } from 'react';
import type { ServiceId } from './coachService';

export interface CoachModes {
  picker: boolean;
  providers: ServiceId[];
}

/** A server's answer, reduced to what the page uses; anything unexpected reads as "no picker". */
export function readModes(j: unknown): CoachModes {
  const o = (j && typeof j === 'object' ? j : {}) as { picker?: unknown; providers?: unknown };
  const providers = Array.isArray(o.providers) ? (o.providers.filter((p) => p === 'venice' || p === 'workers-ai' || p === 'greenpt') as ServiceId[]) : [];
  return { picker: o.picker === true && providers.length > 0, providers: o.picker === true ? providers : [] };
}

let cached: Promise<CoachModes> | null = null;
const ask = (): Promise<CoachModes> => (cached ??= fetch('/api/coach?modes', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then(readModes).catch(() => ({ picker: false, providers: [] })));

/** null while the answer is on its way. Only asks when the build has the picker (`wanted`), otherwise answers "no picker" at once. */
export function useCoachModes(wanted: boolean): CoachModes | null {
  const [modes, setModes] = useState<CoachModes | null>(wanted ? null : { picker: false, providers: [] });
  useEffect(() => {
    if (!wanted) return;
    let on = true;
    ask().then((m) => on && setModes(m));
    return () => { on = false; };
  }, [wanted]);
  return modes;
}
