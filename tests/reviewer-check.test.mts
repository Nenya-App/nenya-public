// The coach page's check of a reviewer code (docs/coach-review-panel-scope.md, step 3): POST /api/coach?reviewer with the code in the x-nenya-reviewer header. It answers
// valid or not and nothing else, refuses after too many wrong codes from one connection in a day, and keeps no code.
import { createHash, randomBytes } from 'node:crypto';
import { ok } from './helpers.mts';

const sha = (s: string) => createHash('sha256').update(s).digest('hex');
process.env.COACH_ENABLED = 'true';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_IP_SECRET = randomBytes(24).toString('hex');
process.env.COACH_MODEL = 'deepseek-v3.2';
process.env.COACH_REVIEWER_CODES = `river:${sha('the-right-code-0123456789')}`;
delete process.env.COACH_REVIEW; delete process.env.COACH_EXTRA_HOSTS;
(globalThis as any).fetch = async () => { throw new Error('no model call expected'); };

const m = new Map<string, { v: string; e: number }>();
const store = {
  async getWithMetadata(k: string) { const x = m.get(k); return x ? { data: x.v, etag: String(x.e) } : null; },
  async set(k: string, v: string, o: any) { const x = m.get(k); if (o?.onlyIfNew && x) return { modified: false }; if (o?.onlyIfMatch && (!x || o.onlyIfMatch !== String(x.e))) return { modified: false }; m.set(k, { v, e: (x?.e ?? 0) + 1 }); return { modified: true }; },
};
const { default: handler, __useStoreForTests } = await import('../netlify/functions/coach.mts');
const { REVIEWER_CHECKS } = await import('../src/lib/reviewerCodes.ts');
__useStoreForTests(store);

const check = async (code: string | null, ip = '198.51.100.7', origin: string | null = 'https://nenya.biz') => {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (origin) headers.origin = origin;
  if (code !== null) headers['x-nenya-reviewer'] = code;
  const res = await handler(new Request('https://nenya.biz/api/coach?reviewer', { method: 'POST', headers, body: '{}' }), { ip });
  const t = await res.text();
  return { status: res.status, body: t ? JSON.parse(t) : null };
};

let x = await check('the-right-code-0123456789');
ok('with the switch off there is no check: the request is handled as any other message, and refused', x.status >= 400 && x.body?.valid === undefined);
process.env.COACH_REVIEW = 'on';
x = await check('the-right-code-0123456789');
ok('a right code is valid, and the answer says nothing else (no label)', x.status === 200 && x.body.valid === true && Object.keys(x.body).join() === 'valid' && !JSON.stringify(x.body).includes('river'));
x = await check('a-wrong-code');
ok('a wrong code is not valid, with the same shape of answer', x.status === 200 && x.body.valid === false && Object.keys(x.body).join() === 'valid');
ok('no code is not valid', (await check(null)).body.valid === false && (await check('')).body.valid === false);
ok('another site may not ask', (await check('the-right-code-0123456789', '198.51.100.7', 'https://example.com')).status === 403);
ok(`a reasonable number of wrong codes a day (${REVIEWER_CHECKS})`, REVIEWER_CHECKS >= 5 && REVIEWER_CHECKS <= 20);
for (let i = 0; i < REVIEWER_CHECKS; i++) await check(`wrong-${i}`, '203.0.113.50');
x = await check('the-right-code-0123456789', '203.0.113.50');
ok('after that many wrong codes the connection is refused for the day, even with the right code', x.status === 429 && x.body.valid === undefined);
ok('another connection is not affected', (await check('the-right-code-0123456789', '203.0.113.51')).body.valid === true);
ok('right codes do not use up the wrong-code count', (await Promise.all(Array.from({ length: REVIEWER_CHECKS + 2 }, () => check('the-right-code-0123456789', '203.0.113.52')))).every((r) => r.body.valid === true));
const stored = JSON.stringify([...m.entries()]);
ok('no code, no label and no address is kept (one-way daily codes and plain counts only)', !/wrong-|the-right-code|river|203\.0\.113/.test(stored) && [...m.keys()].every((k) => /^c\/\d{4}-\d{2}-\d{2}\/[0-9a-f]{32}$/.test(k) || k.startsWith('m/')));
ok('checks are counted as numbers only', [...m.keys()].some((k) => k.endsWith('/coach.reviewer.check.valid')) && [...m.keys()].some((k) => k.endsWith('/coach.reviewer.check.invalid')) && [...m.keys()].some((k) => k.endsWith('/coach.reviewer.check.limited')));

// The two switches go together, and either on production is a decision to review (docs/production-env.md).
const { reviewEnv } = await import('../src/lib/envReview.ts');
const findings = (vars: Record<string, string>) => reviewEnv(Object.entries(vars).map(([key, value]) => ({ key, value, inProduction: true })));
ok('either switch on production is listed for review', findings({ COACH_REVIEW: 'on', VITE_COACH_REVIEW: 'on' }).filter((f) => f.level === 'REVIEW' && /REVIEW$/.test(f.key)).length === 2);
ok('one without the other is flagged to turn off', findings({ COACH_REVIEW: 'on' }).some((f) => f.level === 'TURN OFF' && f.key === 'COACH_REVIEW') && findings({ VITE_COACH_REVIEW: 'on' }).some((f) => f.level === 'TURN OFF' && f.key === 'VITE_COACH_REVIEW'));
ok('codes without the switch are listed for review', findings({ COACH_REVIEWER_CODES: 'x:y' }).some((f) => f.key === 'COACH_REVIEWER_CODES'));
