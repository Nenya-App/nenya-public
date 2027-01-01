// What the adult check's page does with the server's answer. k-ID hands over a claim token as soon as the check starts, before the visitor has typed
// an email, so a "pending" answer must leave k-ID's box on the page (seen on staging 2026-12-29: the box was replaced by the waiting message).
import { readFileSync } from 'node:fs';
import { afterReply } from '../src/lib/ageFlow.ts';
let failed = 0;
const ok = (name: string, cond: boolean) => { if (!cond) failed++; console.log(cond ? 'PASS' : 'FAIL', name); };
const read = (p: string) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

const pending = afterReply({ status: 'pending', ticket: 't1' });
ok('a pending answer keeps k-ID\'s box on the page', pending.phase === 'gate');
ok('a pending answer keeps the ticket to ask again with', pending.ticket === 't1' && !pending.passed);
const pass = afterReply({ status: 'pass' });
ok('a pass is a pass, and the asking stops', pass.passed && pass.ticket === null);
const fail = afterReply({ status: 'fail' });
ok('a fail shows the failed message, and the asking stops', fail.phase === 'failed' && fail.ticket === null && !fail.passed);
const error = afterReply({ status: 'error' });
ok('an error shows the error message, and the asking stops', error.phase === 'error' && error.ticket === null && !error.passed);

const flow = read('src/coach/KidFlow.tsx');
ok('the page uses that rule and has no screen of its own that replaces the box while waiting', /afterReply\(/.test(flow) && !/'waiting'/.test(flow));
const gate = read('src/coach/AgeGate.tsx');
ok('the check\'s screen scrolls inside its space, so what follows it is not drawn over the box', /<main className="[^"]*\bh-full\b[^"]*\boverflow-y-auto\b[^"]*"[^>]*data-age-gate/.test(gate));

// ── polling through a passing fault ──
{
  const { pollStep, POLL_FAILURE_LIMIT } = await import('../src/lib/ageFlow.ts');
  const err = { status: 'error' } as const;
  ok('one or two failed requests keep the check waiting', POLL_FAILURE_LIMIT === 3 && pollStep(0, err).stop === false && pollStep(1, err).stop === false && pollStep(1, err).failures === 2);
  ok('the third failure in a row ends it', pollStep(2, err).stop === true);
  ok('a good reply resets the count', pollStep(2, { status: 'pending', ticket: 't' }).failures === 0 && pollStep(2, { status: 'pending', ticket: 't' }).stop === false);
  ok('a pass or a fail ends the waiting at once', pollStep(0, { status: 'pass' }).stop === true && pollStep(0, { status: 'fail' }).stop === true);
}
process.exit(failed ? 1 : 0);
