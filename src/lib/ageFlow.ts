// What the adult check's page does with the server's answer (src/coach/KidFlow.tsx). k-ID hands over a claim token as soon as the check starts,
// before the visitor has typed an email, so "pending" keeps k-ID's box on the page and only remembers the ticket to ask again with.
export type AgeReply = { status: 'pass' } | { status: 'pending'; ticket: string } | { status: 'fail' } | { status: 'error' };
export type AgeStep = { phase: 'gate' | 'failed' | 'error'; ticket: string | null; passed: boolean };

export function afterReply(r: AgeReply): AgeStep {
  if (r.status === 'pending') return { phase: 'gate', ticket: r.ticket, passed: false };
  if (r.status === 'pass') return { phase: 'gate', ticket: null, passed: true };
  return { phase: r.status === 'fail' ? 'failed' : 'error', ticket: null, passed: false };
}

/** A dropped connection or a busy server should not throw away a check the visitor is part-way through. */
export const POLL_FAILURE_LIMIT = 3;
/** While waiting on k-ID: how many requests in a row have failed, and whether to stop asking. */
export function pollStep(failures: number, r: AgeReply): { failures: number; stop: boolean } {
  if (r.status === 'error') return { failures: failures + 1, stop: failures + 1 >= POLL_FAILURE_LIMIT };
  return { failures: 0, stop: r.status !== 'pending' };
}
