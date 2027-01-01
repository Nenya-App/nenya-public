// The coach's adult check (docs/age-check.md): the pass cookie, the server's exchange with k-ID, the age-pass function, and the coach refusing messages without a pass.
import { randomBytes } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
process.env.COACH_ENABLED = 'true';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_MODEL = 'deepseek-v3.2';
process.env.COACH_FORM_CHECK = 'off';
delete process.env.COACH_IP_SECRET; delete process.env.COACH_SIGNING_KEY; delete process.env.COACH_OWNER_TOKEN_HASH;
let modelCalls = 0;
const realFetch = globalThis.fetch;
(globalThis as any).fetch = async () => {
  modelCalls++;
  return new Response(JSON.stringify({ choices: [{ message: { content: 'What need might be behind it?' } }] }), { status: 200 });
};
const { default: coach } = await import('../netlify/functions/coach.mts');
const { default: agePass } = await import('../netlify/functions/age-pass.mts');
const { signValue, readValue, makePass, makeTicket, cookieValue, hasValidPass, passCookie, ageNow, COACH_MIN_AGE } = await import('../src/lib/agePass.ts');
const { kidConfig, claimCheck, ticketCheck, KID_API_HOSTS } = await import('../src/lib/kidCheck.ts');
import { ok } from './helpers.mts';

const SECRET = randomBytes(24).toString('hex');
const NOW = Date.UTC(2027, 0, 5, 12, 0, 0);

// ── the signed pass ────────────────────────────────────────────────────────────────────────────
const pass = makePass(SECRET, NOW);
ok('a pass made now reads back as a pass', readValue(pass, 'pass', SECRET, NOW + 1000)?.k === 'pass');
ok('a pass carries only a kind, an expiry and a random value: no identity', Object.keys(JSON.parse(Buffer.from(pass.split('.')[0], 'base64url').toString())).sort().join() === 'exp,k,n');
ok('a pass lasts 30 days and not a day more', !!readValue(pass, 'pass', SECRET, NOW + 29 * 86_400_000) && !readValue(pass, 'pass', SECRET, NOW + 30 * 86_400_000 + 1));
ok('a pass signed with another secret is refused', !readValue(pass, 'pass', randomBytes(24).toString('hex'), NOW));
ok('a pass with its body changed is refused', (() => { const [b, m] = pass.split('.'); const j = JSON.parse(Buffer.from(b, 'base64url').toString()); j.exp += 9e9; return !readValue(Buffer.from(JSON.stringify(j)).toString('base64url') + '.' + m, 'pass', SECRET, NOW); })());
ok('nothing, junk and a short secret never pass', !readValue(null, 'pass', SECRET, NOW) && !readValue('a.b.c', 'pass', SECRET, NOW) && !readValue('x', 'pass', SECRET, NOW) && !readValue(pass, 'pass', 'short', NOW) && !readValue(pass, 'pass', undefined, NOW));
const ticket = makeTicket(SECRET, 'abcd1234-ef56', NOW);
ok('a ticket reads back with its request number, and expires in two hours', readValue(ticket, 'ticket', SECRET, NOW)?.cid === 'abcd1234-ef56' && !readValue(ticket, 'ticket', SECRET, NOW + 121 * 60_000));
ok('a ticket is not a pass and a pass is not a ticket', !readValue(ticket, 'pass', SECRET, NOW) && !readValue(pass, 'ticket', SECRET, NOW));
ok('a ticket with no request number is refused', !readValue(signValue('ticket', SECRET, NOW, 60_000), 'ticket', SECRET, NOW));
ok('the cookie is read out of a Cookie header among others', cookieValue(`a=1; nenya_age=${pass}; b=2`) === pass && cookieValue('a=1') === null && cookieValue(null) === null && cookieValue('xnenya_age=1') === null);
ok('the cookie is Secure, Strict, sent only to /api/, lasts 30 days, and the device can erase it (not HttpOnly)', (() => { const c = passCookie('v'); return !/HttpOnly/.test(c) && /Secure/.test(c) && /SameSite=Strict/.test(c) && /Path=\/api\//.test(c) && /Max-Age=2592000/.test(c); })());
{
  const written: string[] = [];
  const g = globalThis as any;
  g.document = { set cookie(v: string) { written.push(v); } };
  g.localStorage = { length: 0, key: () => null, removeItem: () => {} };
  const { wipeDevice } = await import('../src/lib/deviceMemory.ts');
  wipeDevice({ keepOwner: true });
  wipeDevice({ keepOwner: false });
  ok('Forget me and Emergency Exit expire the pass cookie on the device, on the same path', written.length === 2 && written.every((c) => c.startsWith('nenya_age=;') && /Max-Age=0/.test(c) && /Path=\/api\//.test(c) && !/HttpOnly/.test(c)));
  delete g.document;
  delete g.localStorage;
}
ok('a request carrying a good cookie has a valid pass, one without does not', hasValidPass(new Request('https://nenya.biz/api/coach', { headers: { cookie: `nenya_age=${pass}` } }), SECRET, NOW) && !hasValidPass(new Request('https://nenya.biz/api/coach'), SECRET, NOW));

ok('a secret with a trailing newline in the settings still verifies what it signed', hasValidPass(new Request('https://nenya.biz/api/coach', { headers: { cookie: `nenya_age=${pass}` } }), SECRET + '\n', NOW) && !!readValue(pass, 'pass', ` ${SECRET} `, NOW));

// ── ages ───────────────────────────────────────────────────────────────────────────────────────
ok('the coach floor is 18', COACH_MIN_AGE === 18);
ok('a verified birth date gives the age today, counting birthdays', ageNow({ verifiedDob: '2000-01-05' }, NOW) === 27 && ageNow({ verifiedDob: '2000-01-06' }, NOW) === 26 && ageNow({ verifiedDob: '2009-01-05' }, NOW) === 18);
ok('without a birth date, the age at the check plus the whole years since', ageNow({ verifiedAge: 17, verifiedAt: '2025-06-01T00:00:00Z' }, NOW) === 18 && ageNow({ verifiedAge: 17, verifiedAt: '2026-06-01T00:00:00Z' }, NOW) === 17 && ageNow({ verifiedAge: 30, verifiedAt: '2027-01-05T00:00:00Z' }, NOW) === 30);
ok('no checked age gives no age', ageNow(null, NOW) === null && ageNow({}, NOW) === null && ageNow({ verifiedAge: 'x', verifiedAt: 'y' }, NOW) === null && ageNow({ verifiedDob: 'nope' }, NOW) === null);

// ── configuration ──────────────────────────────────────────────────────────────────────────────
const TEST = { KID_SECRET_KEY: 'kgs_test_abc', KID_API_URL: 'https://kai-api.test.k-id.com/api/v1', AGE_PASS_SECRET: SECRET };
ok('a test key with the test address is a configuration', !!kidConfig(TEST));
ok('a live key with the live address is a configuration', !!kidConfig({ ...TEST, KID_SECRET_KEY: 'kgs_live_abc', KID_API_URL: 'https://kai-api.k-id.com/api/v1/' }));
ok('a key that does not match its address is refused (a live key never goes to the test address, nor the reverse)', !kidConfig({ ...TEST, KID_SECRET_KEY: 'kgs_live_abc' }) && !kidConfig({ ...TEST, KID_API_URL: 'https://kai-api.k-id.com/api/v1' }));
ok('any address but k-ID\'s two over https is refused', !kidConfig({ ...TEST, KID_API_URL: 'https://evil.example/api/v1' }) && !kidConfig({ ...TEST, KID_API_URL: 'http://kai-api.test.k-id.com/api/v1' }) && !kidConfig({ ...TEST, KID_API_URL: 'https://kai-api.test.k-id.com.evil.example/api/v1' }) && !kidConfig({ ...TEST, KID_API_URL: 'https://kai-api.test.k-id.com/fapi/v1' }) && KID_API_HOSTS.length === 2);
ok('a missing key or a short pass secret is no configuration', !kidConfig({ ...TEST, KID_SECRET_KEY: '' }) && !kidConfig({ ...TEST, AGE_PASS_SECRET: 'short' }) && !kidConfig({}));
const cfg = kidConfig(TEST)!;

// ── the exchange with k-ID ─────────────────────────────────────────────────────────────────────
type Call = { url: string; method: string; auth: string | null; body: string | null };
function kidFake(routes: Record<string, { status?: number; body: unknown }>) {
  const calls: Call[] = [];
  const f = (async (url: any, init: any) => {
    const u = new URL(String(url));
    calls.push({ url: String(url), method: init?.method ?? 'GET', auth: init?.headers?.Authorization ?? null, body: init?.body ?? null });
    const r = routes[u.pathname];
    if (!r) return new Response('{}', { status: 404 });
    return new Response(JSON.stringify(r.body), { status: r.status ?? 200 });
  }) as typeof fetch;
  return { f, calls };
}
const ADULT = { ageVerification: { verifiedAge: 34, verifiedAt: '2026-12-01T00:00:00Z' } };
const SID = 'b1a6482d-5242-4b4a-aa88-3fa52595a672';
const CID = 'ae6d4729-af32-42ea-8ef2-ff46c7664802';
{
  const k = kidFake({ '/api/v1/client/claim': { body: { type: 'session', status: 'PASS', sessionId: SID } }, '/api/v1/session/get': { body: ADULT } });
  const r = await claimCheck(k.f, cfg, 'claim-token-123', NOW);
  ok('a claim that passes, for a session k-ID shows as a verified adult, earns a pass', r.status === 'pass' && !!readValue((r as any).pass, 'pass', SECRET, NOW));
  ok('the secret key goes to k-ID as the bearer, the claim token in the body, and the session is read by its id', k.calls[0].auth === 'Bearer kgs_test_abc' && k.calls[0].method === 'POST' && JSON.parse(k.calls[0].body!).claimToken === 'claim-token-123' && k.calls[1].url.endsWith(`/session/get?sessionId=${SID}`));
}
{
  const k = kidFake({ '/api/v1/client/claim': { body: { type: 'session', status: 'PASS', sessionId: SID } }, '/api/v1/session/get': { body: { ageStatus: 'ADULT' } } });
  ok('a pass from k-ID with no checked age (only the age the visitor typed) earns nothing', (await claimCheck(k.f, cfg, 'claim-token-123', NOW)).status === 'fail');
}
{
  const k = kidFake({ '/api/v1/client/claim': { body: { type: 'session', status: 'PASS', sessionId: SID } }, '/api/v1/session/get': { body: { ageVerification: { verifiedDob: '2012-03-01' } } } });
  ok('a checked age under 18 earns nothing', (await claimCheck(k.f, cfg, 'claim-token-123', NOW)).status === 'fail');
}
{
  const k = kidFake({ '/api/v1/client/claim': { body: { type: 'challenge', status: 'PENDING', challengeId: CID } } });
  const r = await claimCheck(k.f, cfg, 'claim-token-123', NOW);
  ok('a claim that is still waiting on the visitor gives back a ticket holding the request number', r.status === 'pending' && readValue((r as any).ticket, 'ticket', SECRET, NOW)?.cid === CID);
}
ok('a failed claim is a fail', (await claimCheck(kidFake({ '/api/v1/client/claim': { body: { type: 'challenge', status: 'FAIL' } } }).f, cfg, 'claim-token-123', NOW)).status === 'fail');
ok('a claim k-ID refuses (used or expired) is an error, and says why in k-ID\'s own short code only', await (async () => { const r = await claimCheck(kidFake({ '/api/v1/client/claim': { status: 400, body: { error: 'CLAIM_TOKEN_CLAIMED' } } }).f, cfg, 'claim-token-123', NOW); return r.status === 'error' && (r as any).reason === 'CLAIM_TOKEN_CLAIMED'; })());
ok('k-ID being unreachable is an error, never a pass', (await claimCheck((async () => { throw new Error('down'); }) as any, cfg, 'claim-token-123', NOW)).status === 'error');
ok('a missing or oversized claim token is an error before k-ID is asked', (await claimCheck(kidFake({}).f, cfg, undefined, NOW)).status === 'error' && (await claimCheck(kidFake({}).f, cfg, 'x'.repeat(2000), NOW)).status === 'error');
ok('a PASS with no session id is not a pass', (await claimCheck(kidFake({ '/api/v1/client/claim': { body: { type: 'session', status: 'PASS' } } }).f, cfg, 'claim-token-123', NOW)).status === 'error');
ok('a session id with odd characters is never sent to k-ID', await (async () => { const k = kidFake({ '/api/v1/client/claim': { body: { type: 'session', status: 'PASS', sessionId: '../../x?y=1' } } }); const r = await claimCheck(k.f, cfg, 'claim-token-123', NOW); return r.status === 'error' && k.calls.length === 1; })());
{
  const t = makeTicket(SECRET, CID, NOW);
  const waiting = kidFake({ '/api/v1/challenge/get-status': { body: { status: 'PENDING' } } });
  const r1 = await ticketCheck(waiting.f, cfg, t, NOW + 60_000);
  ok('a ticket whose request is still waiting stays pending, with the same ticket', r1.status === 'pending' && (r1 as any).ticket === t && waiting.calls[0].url.endsWith(`/challenge/get-status?challengeId=${CID}`));
  const done = kidFake({ '/api/v1/challenge/get-status': { body: { status: 'PASS', sessionId: SID } }, '/api/v1/session/get': { body: ADULT } });
  ok('a ticket whose request has passed, for a verified adult, earns the pass', (await ticketCheck(done.f, cfg, t, NOW + 60_000)).status === 'pass');
  ok('a ticket whose request failed is a fail', (await ticketCheck(kidFake({ '/api/v1/challenge/get-status': { body: { status: 'FAIL', failureReason: 'x' } } }).f, cfg, t, NOW)).status === 'fail');
  ok('an expired, forged or missing ticket is an error and k-ID is not asked', await (async () => { const k = kidFake({}); const a = await ticketCheck(k.f, cfg, t, NOW + 3 * 3_600_000); const b = await ticketCheck(k.f, cfg, 'forged.value', NOW); const c = await ticketCheck(k.f, cfg, undefined, NOW); return a.status === 'error' && b.status === 'error' && c.status === 'error' && k.calls.length === 0; })());
}

// ── the age-pass function ──────────────────────────────────────────────────────────────────────
const call = (body: unknown, opts: { origin?: string; method?: string; type?: string; fetch?: typeof fetch } = {}) =>
  agePass(new Request('https://nenya.biz/api/age-pass', { method: opts.method ?? 'POST', headers: { 'content-type': opts.type ?? 'application/json', origin: opts.origin ?? 'https://nenya.biz' }, body: (opts.method ?? 'POST') === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body) }), undefined, { fetch: opts.fetch, now: NOW });
Object.assign(process.env, TEST);
process.env.AGE_CHECK = 'off';
ok('with the check switched off the function answers 503 and asks k-ID nothing', (await call({ claimToken: 'claim-token-123' })).status === 503);
process.env.AGE_CHECK = 'on';
ok('only POST, from this site, as JSON, small', (await call({}, { method: 'GET' })).status === 405 && (await call({ claimToken: 'x' }, { origin: 'https://evil.example' })).status === 403 && (await call({ claimToken: 'x' }, { type: 'text/plain' })).status === 415 && (await call('x'.repeat(3000))).status === 413 && (await call('not json')).status === 400);
{
  const k = kidFake({ '/api/v1/client/claim': { body: { type: 'session', status: 'PASS', sessionId: SID } }, '/api/v1/session/get': { body: ADULT } });
  const res = await call({ claimToken: 'claim-token-123' }, { fetch: k.f });
  const setCookie = res.headers.get('set-cookie') ?? '';
  ok('a good claim answers pass and sets the pass cookie, and the cookie is a valid pass', res.status === 200 && (await res.json()).status === 'pass' && hasValidPass(new Request('https://nenya.biz/api/coach', { headers: { cookie: setCookie.split(';')[0] } }), SECRET, NOW + 1000));
}
{
  const k = kidFake({ '/api/v1/client/claim': { body: { type: 'challenge', status: 'PENDING', challengeId: CID } } });
  const res = await call({ claimToken: 'claim-token-123' }, { fetch: k.f });
  const j = await res.json();
  ok('a waiting claim answers pending with a ticket and sets no cookie', j.status === 'pending' && typeof j.ticket === 'string' && !res.headers.get('set-cookie'));
}
{
  const res = await call({ claimToken: 'claim-token-123' }, { fetch: kidFake({ '/api/v1/client/claim': { body: { type: 'challenge', status: 'FAIL' } } }).f });
  ok('a failed claim answers fail and sets no cookie', (await res.json()).status === 'fail' && !res.headers.get('set-cookie'));
}
ok('a k-ID problem answers 502 and sets no cookie', await (async () => { const res = await call({ claimToken: 'claim-token-123' }, { fetch: (async () => { throw new Error('x'); }) as any }); return res.status === 502 && !res.headers.get('set-cookie'); })());
ok('a function with no secret key answers 503 config', await (async () => { const keep = process.env.KID_SECRET_KEY; delete process.env.KID_SECRET_KEY; const s = (await call({ claimToken: 'claim-token-123' })).status; process.env.KID_SECRET_KEY = keep; return s === 503; })());
ok('the function keeps nothing: no store, no logging of tokens or ids', (() => { const src = readFileSync(new URL('../netlify/functions/age-pass.mts', import.meta.url), 'utf8') + readFileSync(new URL('../src/lib/kidCheck.ts', import.meta.url), 'utf8'); return !/getStore|console\.(log|info|warn|error)/.test(src); })());
ok('the function is rate-limited', /rateLimit: \{ windowLimit: \d+, windowSize: 60, aggregateBy: \['ip', 'domain'\] \}/.test(readFileSync(new URL('../netlify/functions/age-pass.mts', import.meta.url), 'utf8')));

// ── the coach ──────────────────────────────────────────────────────────────────────────────────
const SESSION = { color1: '#7a9b9e', color2: '#DAC682' };
const msg = (headers: Record<string, string> = {}) =>
  coach(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz', ...headers }, body: JSON.stringify({ messages: [{ role: 'user', content: 'I felt ignored at work today' }], session: SESSION }) }), { ip: '203.0.113.9', geo: { country: { code: 'US' } } });
const region = (headers: Record<string, string> = {}) => coach(new Request('https://nenya.biz/api/coach?region', { headers }), { geo: { country: { code: 'US' } } });
process.env.AGE_PASS_SECRET = SECRET;
const goodCookie = { cookie: `nenya_age=${makePass(SECRET)}` };

process.env.AGE_CHECK = 'off';
modelCalls = 0;
ok('with the check off, the coach answers without a pass, as before', (await msg()).status === 200 && modelCalls > 0);
ok('with the check off, the region answer says nothing about age', !('age' in (await (await region()).json())));

process.env.AGE_CHECK = 'on';
modelCalls = 0;
{
  const res = await msg();
  ok('with the check on, a message with no pass is refused 403 age before any model is called', res.status === 403 && (await res.json()).error === 'age' && modelCalls === 0);
}
ok('a message with a forged or expired pass is refused too', (await msg({ cookie: 'nenya_age=forged.value' })).status === 403 && (await msg({ cookie: `nenya_age=${makePass(SECRET, Date.now() - 31 * 86_400_000)}` })).status === 403);
ok('a message with a good pass is answered', (await msg(goodCookie)).status === 200 && modelCalls > 0);
ok('the region answer says the check is required, and whether this browser holds a pass', await (async () => { const a = (await (await region()).json()).age; const b = (await (await region(goodCookie)).json()).age; return a?.required === true && a.ok === false && b?.required === true && b.ok === true; })());
ok('without a pass secret the coach stays closed (it fails closed)', await (async () => { const keep = process.env.AGE_PASS_SECRET; delete process.env.AGE_PASS_SECRET; const s = (await msg(goodCookie)).status; process.env.AGE_PASS_SECRET = keep; return s === 403; })());

// A reviewer code (docs/coach-review-panel-scope.md) raises the daily allowance and opens nothing else: it is not a way past the adult check.
{
  const { createHash } = await import('node:crypto');
  process.env.COACH_REVIEW = 'on';
  process.env.COACH_REVIEWER_CODES = `tester:${createHash('sha256').update('reviewer-secret').digest('hex')}`;
  const reviewer = { 'x-nenya-reviewer': 'reviewer-secret' };
  modelCalls = 0;
  const refused = await msg(reviewer);
  ok('a valid reviewer code does not get past the adult check', refused.status === 403 && (await refused.json()).error === 'age' && modelCalls === 0);
  ok('a reviewer with a pass is answered like anyone else', (await msg({ ...reviewer, ...goodCookie })).status === 200);
  delete process.env.COACH_REVIEW; delete process.env.COACH_REVIEWER_CODES;
}

process.env.COACH_SHAPE = 'helper';
ok('in the writing helper\'s shape the check is never asked for, so the helper stays open to every age', !('age' in (await (await region()).json())) && (await msg()).status !== 403);
delete process.env.COACH_SHAPE;

// ── the page ───────────────────────────────────────────────────────────────────────────────────
const read = (p: string) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const gate = read('src/coach/AgeGate.tsx');
const flow = read('src/coach/KidFlow.tsx');
const copy = read('src/lib/ageCheckCopy.ts');
const regionGate = read('src/coach/RegionGate.tsx');
ok('k-ID\'s code is loaded only after the button is pressed (a lazy import, behind a state)', /lazy\(\(\) => import\('\.\/KidFlow'\)\)/.test(gate) && /!started/.test(gate) && !/@k-id/.test(gate) && !/@k-id/.test(regionGate));
ok('the page sends every result to our server and decides nothing itself', /\/api\/age-pass/.test(flow) && !/localStorage|sessionStorage|document\.cookie/.test(flow + gate));
ok('the page never asks for k-ID\'s companion-chatbot permission, only chat', /ai-chat/.test(flow) && !/ai-companion/.test(flow));
ok('the gate sits in the region gate, which the coach screens already use, and the helper never reaches it', /kind: 'age'/.test(regionGate) && /j\?\.age\?\.required && !j\.age\.ok/.test(regionGate));
ok('the page holds only the publishable key and the app address, never a secret key', /VITE_KID_PUBLISHABLE_KEY/.test(gate) && !/KID_SECRET|kgs_/.test(gate + flow + copy));
ok('the words say: adults 18 and older, k-ID, a selfie, a photo ID or an age key, the 30-day cookie, reCAPTCHA, and that the helper needs no check', /18/.test(copy) && /k-ID/.test(copy) && /selfie/.test(copy) && /photo ID/.test(copy) && /age key/.test(copy) && /30 days/.test(copy) && /reCAPTCHA/.test(copy) && /writing helper/.test(copy));
ok('the words do not promise that Nenya never sees the answer or the birth date', !/never (see|receive)/i.test(copy) && /does not keep/.test(copy));
(globalThis as any).fetch = realFetch;

// ── the Terms ──────────────────────────────────────────────────────────────────────────────────
{
  const { termsDateFor } = await import('../src/lib/legalDocument.ts');
  const { serverTermsDate } = await import('../src/lib/termsDate.ts');
  const off = { picker: false, workersAi: false, cells: false };
  ok('the adult check does not move the Terms date: it goes live with the December 29, 2026 text (owner, 2026-12-29)', termsDateFor({ ...off, ageCheck: true }) === 'December 29, 2026' && termsDateFor({ ...off, healthConsent: true, ageCheck: true }) === 'December 31, 2026' && termsDateFor(off) === 'December 29, 2026' && termsDateFor({ ...off, healthConsent: true }) === 'December 31, 2026');
  ok('the server works out the same date with the adult check on or off', serverTermsDate({ VITE_AGE_CHECK: 'on' }) === 'December 29, 2026' && serverTermsDate({}) === 'December 29, 2026');
  const src = read('src/lib/legalDocument.ts');
  ok('the Terms describe the adult check only in a build with it on (Sections 15 and 16), naming k-ID, reCAPTCHA, the cookie, its 30 days, what the server keeps, and that a check is no guarantee', /AGE_CHECK \? \[\{ heading: 'Adult check'/.test(src) && /nenya_age/.test(src) && /k-id\.com\/privacy-policy/.test(src) && /reCAPTCHA/.test(src) && /expires after 30 days/.test(src) && /keep none of it: not the token, your email, your photo, your ID, your birth date or your age/.test(src) && /not a guarantee/.test(src));
  const about = read('src/lib/aboutNenya.ts');
  const facts = read('public/mind-facts.txt');
  ok('the About answer and the public facts file are true with the check on or off: no tracking cookies, and the one cookie comes only after the adult check', !/sets no cookies/.test(facts) && /sets no tracking cookies/.test(facts) && /where the coach asks for one/.test(facts) && /nenya_age/.test(facts));
  ok('no text says the page cannot read the cookie', !/cannot be read by the page/.test(src + about + facts));
}
{
  const { describeFailure } = await import('../src/lib/coachErrors.ts');
  ok('a message refused for want of a pass is explained in plain words', /adult check/.test(describeFailure({ status: 403, error: 'age' }).message));
}
{
  const flow = readFileSync('src/coach/KidFlow.tsx', 'utf8');
  const m = /iconUrl: '(https:\/\/nenya\.biz\/icons\/[a-z0-9-]+\.png)'/.exec(flow);
  ok("the declaration gives k-ID the app icon: a public https address of a square PNG we ship", !!m && existsSync('public' + m[1].replace('https://nenya.biz', '')));
}
{
  // Netlify's link checker (installed on the staging site) reads the built static pages as files and fails on a root-relative link to a page that exists only as an app route (/about/terms).
  const html = readFileSync('public/app-privacy.html', 'utf8');
  const bad = [...html.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]).filter((h) => h !== '/' && !existsSync('public' + h) && !existsSync('public' + h + '/index.html'));
  ok('the static privacy page links to app routes with a full address, so the link checker finds a file for every root-relative link', bad.length === 0);
}
