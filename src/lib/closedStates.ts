// Lists of states where the writing helper, and separately the later conversation, are closed. Both are empty by default (COACH_HELPER_CLOSED_STATES, COACH_CHAT_CLOSED_STATES).
// The state is not worked out by Nenya: our host (Netlify) looks up the connection's address and hands the function a subdivision code. It is a rough guess (VPNs, carriers and
// privacy relays defeat it) and is used for this one check, sent back only to the visitor's own page, and never stored or logged.
// A connection whose state is unknown counts as closed whenever a list has anything in it.
import type { HostGeo } from './coachRegion.ts';

/** "CO, ny, US-WA" becomes ["CO", "NY", "WA"]. Anything that is not a two-letter code (with an optional "US-") is dropped. */
export function parseStateList(raw: string | undefined): string[] {
  const out: string[] = [];
  for (const part of String(raw ?? '').split(',')) {
    const m = part.trim().toUpperCase().match(/^(?:US-)?([A-Z]{2})$/);
    if (m && !out.includes(m[1])) out.push(m[1]);
  }
  return out;
}

/** The two-letter state code as the host gave it, or null. */
export function stateOf(geo: HostGeo | undefined): string | null {
  const m = String(geo?.subdivision?.code ?? '').trim().toUpperCase().match(/^(?:US-)?([A-Z]{2})$/);
  return m ? m[1] : null;
}

export function stateClosed(list: string[], geo: HostGeo | undefined): 'open' | 'closed' {
  if (list.length === 0) return 'open';
  const s = stateOf(geo);
  return s === null || list.includes(s) ? 'closed' : 'open';
}
