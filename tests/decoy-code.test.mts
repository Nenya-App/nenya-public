import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { noticeDecoyCode } from '../src/lib/decoyCheck.ts';
import { ownerAllowed } from '../src/lib/ownerGate.ts';
import { ALL_EVENTS, isKnownEvent } from '../src/lib/counters.ts';

const code = 'Ab3'.repeat(13) + 'x'; // 40 letters and digits, the shape of a fake code
const env = { DECOY_URL: 'https://hp.example', DECOY_SECRET: 's3cret' };
let sent: { url: string; init: RequestInit }[] = [];
let counted: string[] = [];
const says = (body: unknown, status = 200) =>
  (async (url: string, init: RequestInit) => { sent.push({ url, init }); return Response.json(body, { status }); }) as unknown as typeof fetch;
const count = (e: string) => { counted.push(e); };
const run = (given: string | null, fetchFn = says({ tripwire: true }), e: Record<string, string> = env, timeoutMs?: number) =>
  noticeDecoyCode('nenya_reviewer', given, count, { env: e, fetchFn, timeoutMs });

// A fake is counted; only its hash leaves.
await run(code);
assert.deepEqual(counted, ['decoy.code-tried.reviewer']);
assert.equal(sent[0].url, 'https://hp.example/internal/tripwire-check');
assert.equal(new Headers(sent[0].init.headers).get('x-hp-proxy'), 's3cret');
assert.deepEqual(JSON.parse(String(sent[0].init.body)), { kind: 'nenya_reviewer', code_hash: createHash('sha256').update('tripwire|nenya_reviewer|' + code).digest('hex') });
assert.ok(!String(sent[0].init.body).includes(code));

// Nothing is counted for an ordinary wrong code, an error, or a honeypot that is down or slow.
counted = [];
await run(code, says({ tripwire: false }));
await run(code, says({}, 500));
await run(code, (async () => { throw new Error('down'); }) as unknown as typeof fetch);
await run(code, ((_u: string, init: RequestInit) => new Promise((_r, no) => init.signal!.addEventListener('abort', () => no(new Error('slow'))))) as unknown as typeof fetch, env, 20);
assert.deepEqual(counted, []);
// Nothing is sent when not set up, or for anything that isn't the shape of a fake.
sent = [];
await run(code, says({ tripwire: true }), {});
for (const other of [null, '', 'hello', code + 'y', code.slice(1), 'a-'.repeat(20)]) await run(other);
assert.equal(sent.length, 0);

// The owner check passes a wrong token on to be looked at, and never a right one.
const ownerToken = 'owner-token-for-this-test';
process.env.COACH_OWNER_TOKEN_HASH = createHash('sha256').update(ownerToken).digest('hex');
const tried: string[] = [];
const ask = (t?: string) => ownerAllowed(new Request('https://x/', { headers: t ? { 'x-nenya-owner': t } : {} }), async () => null, async (w) => { tried.push(w); });
assert.equal(await ask(ownerToken), true);
assert.equal(await ask(), false);
assert.equal(await ask(code), false);
assert.deepEqual(tried, [code]);

// A voice code has its own shape; the other kinds keep theirs.
sent = []; counted = [];
const voice = 'NVA-ABCDE-FGH12-34567-89JKM';
const hear = (given: string) => noticeDecoyCode('nenya_voice', given, count, { env, fetchFn: says({ tripwire: true }) });
await hear(voice);
assert.deepEqual(counted, ['decoy.code-tried.voice']);
assert.deepEqual(JSON.parse(String(sent[0].init.body)), { kind: 'nenya_voice', code_hash: createHash('sha256').update('tripwire|nenya_voice|' + voice).digest('hex') });
sent = [];
for (const other of [code, voice.toLowerCase(), voice.slice(0, -1), voice.replace(/-/g, '')]) await hear(other);
await run(voice);
assert.equal(sent.length, 0);

for (const e of ['decoy.code-tried.reviewer', 'decoy.code-tried.owner', 'decoy.code-tried.voice', 'voice.code.unknown', 'voice.checkout.capped']) {
  assert.ok(isKnownEvent(e) && ALL_EVENTS.includes(e), e);
}
console.log('decoy-code: ok');
