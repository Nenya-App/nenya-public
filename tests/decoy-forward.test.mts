import assert from 'node:assert/strict';
import { DECOY_PATHS, forwardDecoy } from '../src/lib/decoyForward.ts';
import edge, { config } from '../netlify/edge-functions/decoys.ts';

let seen: { url: string; init: RequestInit } | null = null;
const answering = (status: number, headers: Record<string, string> = {}) =>
  (async (url: string, init: RequestInit) => { seen = { url, init }; return new Response('decoy', { status, headers }); }) as unknown as typeof fetch;
const opts = { url: 'https://hp.example', secret: 's3cret', ip: '198.51.100.7' };
const req = () => new Request('https://nenya.biz/wp-login.php?a=1', {
  method: 'POST', body: 'log=a&pwd=b',
  headers: { cookie: 'pass=private', 'user-agent': 'probe/1', 'x-api-key': 'k', 'x-hp-client-ip': '6.6.6.6' },
});

// Passed on with the secret and the address Netlify saw; cookies and forged headers are not.
const original = req();
const res = await forwardDecoy(original, { ...opts, fetchFn: answering(401) });
assert.equal(res?.status, 401);
assert.equal(seen!.url, 'https://hp.example/wp-login.php?a=1');
const sent = new Headers(seen!.init.headers);
assert.equal(sent.get('x-hp-proxy'), 's3cret');
assert.equal(sent.get('x-hp-client-ip'), '198.51.100.7');
assert.equal(sent.get('user-agent'), 'probe/1');
assert.equal(sent.get('x-api-key'), 'k');
assert.equal(sent.get('cookie'), null);
assert.equal(seen!.init.redirect, 'manual');
assert.equal(new TextDecoder().decode(seen!.init.body as Uint8Array), 'log=a&pwd=b');
// The page behind still gets the body if we fall through.
assert.equal(await original.text(), 'log=a&pwd=b');

// A redirect (the ending) goes to the visitor as it is.
assert.equal((await forwardDecoy(req(), { ...opts, fetchFn: answering(302, { location: 'https://example.org/' }) }))?.status, 302);
// The site's header rules don't reach edge function answers, so the protective ones are set here.
const guarded = (await forwardDecoy(req(), { ...opts, fetchFn: answering(200, { 'content-type': 'text/html' }) }))!;
assert.equal(guarded.headers.get('content-type'), 'text/html');
assert.equal(guarded.headers.get('x-content-type-options'), 'nosniff');
assert.equal(guarded.headers.get('x-frame-options'), 'DENY');
assert.match(guarded.headers.get('strict-transport-security')!, /max-age=31536000/);
assert.match(guarded.headers.get('content-security-policy')!, /default-src 'none'.*frame-ancestors 'none'/);
assert.equal(await guarded.text(), 'decoy');

// Over its limit, broken, refusing the secret, unreachable or slow to start: the normal page.
for (const status of [404, 429, 500, 503]) assert.equal(await forwardDecoy(req(), { ...opts, fetchFn: answering(status) }), null, String(status));
assert.equal(await forwardDecoy(req(), { ...opts, fetchFn: (async () => { throw new Error('down'); }) as unknown as typeof fetch }), null);
const hangs = ((_u: string, init: RequestInit) => new Promise((_r, no) => init.signal!.addEventListener('abort', () => no(new Error('aborted'))))) as unknown as typeof fetch;
assert.equal(await forwardDecoy(req(), { ...opts, fetchFn: hangs, timeoutMs: 20 }), null);

// Only decoy addresses, and never the owner's page, robots.txt or an ordinary page.
assert.deepEqual(config.path, DECOY_PATHS);
for (const p of DECOY_PATHS) assert.ok(!/^\/(admin($|\/)|robots\.txt|coach|cell|find-a-line|reminders|api\/(?!internal|v1\/admin)|\*|$)/.test(p), p);
for (const p of ['/.env', '/wp-login.php', '/backup/*', '/if-your-device-was-used']) assert.ok(DECOY_PATHS.includes(p), p);

// Not set up: nothing is sent anywhere.
let passed = 0;
(globalThis as Record<string, unknown>).Netlify = { env: { get: () => undefined } };
const realFetch = globalThis.fetch;
globalThis.fetch = (async () => { throw new Error('must not be called'); }) as typeof fetch;
const out = await edge(req(), { ip: '1.2.3.4', next: async () => { passed++; return new Response('page'); } });
globalThis.fetch = realFetch;
assert.equal(await out.text(), 'page');
assert.equal(passed, 1);

console.log('decoy-forward: ok');
