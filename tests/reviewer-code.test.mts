// Reviewer codes (docs/coach-review-panel-scope.md): a code the owner gives a reviewer raises that reviewer's daily allowance, and nothing else.
import { createHash, randomBytes } from 'node:crypto';
import { execFileSync } from 'node:child_process';
process.env.COACH_ENABLED = 'true';
process.env.COACH_ABOUT_ANSWERS = 'off';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice'; // these tests stub Venice's address
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_IP_SECRET = randomBytes(24).toString('hex');
process.env.COACH_MODEL = 'deepseek-v3.2';
delete process.env.COACH_SIGNING_KEY;
(globalThis as any).fetch = async () => new Response(JSON.stringify({ choices: [{ message: { content: 'Thank you for telling me.' } }] }), { status: 200 });
const { reviewerFor, REVIEWER_TURNS } = await import('../src/lib/reviewerCodes.ts');
import { ok } from './helpers.mts';

const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const env = { COACH_REVIEW: 'on', COACH_REVIEWER_CODES: `first:${sha('code-one')}, second:${sha('code-two')}` };
ok('a code is matched to its label', reviewerFor('code-one', env) === 'first' && reviewerFor('code-two', env) === 'second');
ok('a wrong or missing code is nobody', reviewerFor('code-three', env) === null && reviewerFor('', env) === null && reviewerFor(null, env) === null);
ok('nothing is accepted with the switch off', reviewerFor('code-one', { ...env, COACH_REVIEW: undefined }) === null);
ok('a broken list entry is skipped, not fatal', reviewerFor('code-two', { COACH_REVIEW: 'on', COACH_REVIEWER_CODES: `junk,,:x,second:${sha('code-two')}` }) === 'second');
ok('the reviewer allowance is 60 messages a day', REVIEWER_TURNS === 60);

// The allowance through the coach itself: a fresh in-memory count, a one-turn allowance for everyone else.
const counts = new Map<string, string>();
const memory = { getWithMetadata: async (k: string) => (counts.has(k) ? { data: counts.get(k), etag: counts.get(k) } : null), set: async (k: string, v: string) => (counts.set(k, v), { modified: true }) };
const { default: handler, __useStoreForTests } = await import('../netlify/functions/coach.mts');
__useStoreForTests(memory);
process.env.COACH_IP_TURNS = '1';
Object.assign(process.env, env);
const start = async (code?: string) => {
  const res = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz', ...(code ? { 'x-nenya-reviewer': code } : {}) }, body: JSON.stringify({ messages: [{ role: 'user', content: 'My boss moved the deadline again.' }], session: { color1: '#7a9b9e', color2: '#DAC682' } }) }), { ip: '203.0.113.9' });
  return (await res.json()) as { blocked?: string; reply?: string };
};
ok('without a code the ordinary allowance applies', !(await start()).blocked && (await start()).blocked === 'ip');
ok('with a code the same connection may go on', !(await start('code-one')).blocked && !(await start('code-one')).blocked);
ok('a wrong code gets no more than anyone', (await start('code-three')).blocked === 'ip');
delete process.env.COACH_REVIEW;
ok('with the switch off a right code gets no more either', (await start('code-one')).blocked === 'ip');

const out = execFileSync('node', ['scripts/make-reviewer-code.mjs', 'river'], { encoding: 'utf8' });
const code = /Code for the reviewer: (\S+)/.exec(out)?.[1] ?? '';
const entry = /COACH_REVIEWER_CODES entry: (\S+)/.exec(out)?.[1] ?? '';
ok('the script makes a long code and the matching entry', code.length >= 20 && reviewerFor(code, { COACH_REVIEW: 'on', COACH_REVIEWER_CODES: entry }) === 'river');

// The Terms describe reviewers only in a build with them on (VITE_COACH_REVIEW=on), without moving the Terms date.
{
  const { readFileSync } = await import('node:fs');
  const src = readFileSync('src/lib/legalDocument.ts', 'utf8');
  ok('the Terms name invited reviewers, the label, that safety and the adult check still apply, and that a review is not a study, only in a build with the switch on', /COACH_REVIEW \? \[\{ heading: 'Invited reviewers'/.test(src) && /does not turn off any safety check, and it does not replace the adult check/.test(src) && /stored with the code’s label/.test(src) && /It is not an endorsement, a clinical review or a study/.test(src) && /VITE_COACH_REVIEW === 'on'/.test(src));
  ok('the reviewer code is listed among what stays on the device, only in that build', /COACH_REVIEW \? \['Only if you are an invited reviewer/.test(src));
  const { termsDateFor } = await import('../src/lib/legalDocument.ts');
  ok('reviewers do not move the Terms date', termsDateFor({ picker: false, workersAi: false, cells: false }) === 'December 29, 2026');
}
