// The voice sales functions and paid speech: off by default, who is refused, what a webhook does, and that a paid request spends and returns characters.
import Stripe from 'stripe';
import { createHash } from 'node:crypto';
import { capDay } from '../src/lib/dailyCap.ts';
import { eventKey } from '../src/lib/counters.ts';
import { ok } from './helpers.mts';
import { PACK_CHARS, balanceOf, codeFor, grant } from '../src/lib/voiceBalance.ts';
import { voiceProof } from '../src/lib/voiceProof.ts';
import { handleCheckout } from '../netlify/functions/voice-checkout.mts';
import { handleClaim } from '../netlify/functions/voice-claim.mts';
import { handleWebhook } from '../netlify/functions/voice-webhook.mts';
import { handleSpeak } from '../netlify/functions/speak.mts';

const data = new Map<string, { data: string; etag: string }>();
let n = 0;
const store = {
  getWithMetadata: async (k: string) => data.get(k) ?? null,
  set: async (k: string, v: string, o?: { onlyIfMatch?: string; onlyIfNew?: boolean }) => {
    const cur = data.get(k);
    if ((o?.onlyIfNew && cur) || (o?.onlyIfMatch && cur?.etag !== o.onlyIfMatch)) return { modified: false };
    data.set(k, { data: v, etag: `e${++n}` });
    return { modified: true };
  },
};
const US = { geo: { country: { code: 'US' } } };
const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`https://nenya.biz${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://nenya.biz', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });

let made = 0;
const checkout = { create: async () => { made++; return { url: 'https://checkout.stripe.test/x' }; }, store };
const session = { id: 'cs_test_abc', status: 'complete', payment_status: 'paid', currency: 'usd', amount_subtotal: 500, created: Math.floor(Date.now() / 1000), metadata: { product: 'voice', voice_ref: 'ref_9' }, payment_intent: { id: 'pi_9', latest_charge: { amount_refunded: 0, disputed: false, payment_method_details: { type: 'card', card: { country: 'US' } } } } };
const stripe = () => ({ checkout: { sessions: { retrieve: async () => session as any } }, refunds: { create: async () => ({}) }, paymentIntents: { retrieve: async (id: string) => ({ metadata: id === 'pi_other' ? {} : { voice_ref: id.replace('pi_', 'ref_') } }) as any } });
const HOOK = 'whsec_test_secret';
const signer = new Stripe('sk_test_unused');
const hookDeps = { verify: (b: string, s: string, k: string) => signer.webhooks.constructEvent(b, s, k), stripe, store: () => store };
const send = (type: string, object: object, secret = HOOK) => {
  const body = JSON.stringify({ id: 'evt_1', object: 'event', type, data: { object } });
  return handleWebhook(post('/api/voice-webhook', body, { 'stripe-signature': signer.webhooks.generateTestHeaderString({ payload: body, secret }) }), hookDeps);
};

process.env.COACH_ENABLED = 'true';
ok('sales functions are off unless switched on', (await handleCheckout(post('/api/voice-checkout', {}), US, checkout)).status === 503 && (await handleClaim(post('/api/voice-claim', { session: 'cs_test_abc' }), { stripe, store: () => store })).status === 503 && (await send('charge.refunded', { payment_intent: 'pi_9' })).status === 503 && made === 0);

Object.assign(process.env, { VOICE_SALES: 'test', STRIPE_SECRET_KEY: 'sk_test_x', VOICE_CODE_SECRET: 'code-secret', STRIPE_WEBHOOK_SECRET: HOOK, COACH_TICKET_SECRET: 'ticket', VENICE_API_KEY: 'v' });
ok('a US visitor gets the checkout address', (await handleCheckout(post('/api/voice-checkout', {}), US, checkout)).status === 200 && made === 1);
ok('outside the US and from another site are refused', (await handleCheckout(post('/api/voice-checkout', {}), { geo: { country: { code: 'CA' } } }, checkout)).status === 403 && (await handleCheckout(post('/api/voice-checkout', {}, { Origin: 'https://example.com' }), US, checkout)).status === 403 && made === 1);

let liveParams: any;
const capture = { create: async (params: any) => { liveParams = params; return { url: 'https://checkout.stripe.test/x' }; }, store };
Object.assign(process.env, { VOICE_SALES: 'live', STRIPE_SECRET_KEY: 'sk_live_x' });
await handleCheckout(post('/api/voice-checkout', {}), US, capture);
ok('a live sale asks for the terms box', liveParams?.consent_collection?.terms_of_service === 'required');
Object.assign(process.env, { VOICE_SALES: 'test', STRIPE_SECRET_KEY: 'sk_test_x' });

const code = codeFor('code-secret', 'ref_9');
let r = await handleClaim(post('/api/voice-claim', { session: 'cs_test_abc' }), { stripe, store: () => store });
ok('a paid session is turned into its code', r.status === 200 && (await r.json()).code === code && r.headers.get('cache-control') === 'no-store');
ok('a made-up session id is refused', (await handleClaim(post('/api/voice-claim', { session: 'pi_9' }), { stripe, store: () => store })).status === 400);

const text = 'What are you needing?';
let audio = () => new Response(new Uint8Array([1]), { status: 200, headers: { 'Content-Type': 'audio/mpeg' } });
const speak = (extra: object) => handleSpeak(post('/api/speak', { text, proof: voiceProof('ticket', 'venice', text), ...extra }), US, { fetch: async () => audio(), store, voice: store });
ok('a voice code speaks with the free switch off, and is charged the characters', (await speak({ code })).status === 200 && (await balanceOf(store, code)) === PACK_CHARS - text.length);
ok('without a code the free voice stays off', (await speak({})).status === 503);
ok('a wrong code gets nothing', (await speak({ code: 'nonsense' })).status === 402 && (await speak({ code: codeFor('code-secret', 'ref_none') })).status === 402);
audio = () => new Response('{}', { status: 500, headers: { 'Content-Type': 'application/json' } });
ok('characters come back when no audio comes', (await speak({ code })).status === 502 && (await balanceOf(store, code)) === PACK_CHARS - text.length);
process.env.COACH_VOICE_PAID_DAILY_CHARS = '1';
ok('the paid daily limit returns the characters too', (await speak({ code })).status === 429 && (await balanceOf(store, code)) === PACK_CHARS - text.length);
delete process.env.COACH_VOICE_PAID_DAILY_CHARS;

ok('a webhook with a wrong signature is refused', (await send('charge.refunded', { payment_intent: 'pi_9' }, 'whsec_other')).status === 400 && (await balanceOf(store, code))! > 0);
ok('a refund empties the code', (await send('charge.refunded', { payment_intent: 'pi_9' })).status === 200 && (await balanceOf(store, code)) === 0);
ok('a refund of something else is left alone', (await send('charge.refunded', { payment_intent: 'pi_other' })).status === 200);
await grant(store, codeFor('code-secret', 'ref_10'));
ok('a dispute empties the code, and a finished-payment message cannot bring a voided one back', (await send('charge.dispute.created', { payment_intent: 'pi_10' })).status === 200 && (await balanceOf(store, codeFor('code-secret', 'ref_10'))) === 0 && (await send('checkout.session.completed', session)).status === 200 && (await balanceOf(store, code)) === 0);

// The daily cap on checkouts, for everyone together.
const counted = async (event: string) => Number(data.get(eventKey(capDay(), event))?.data ?? 0);
const start = (deps = checkout) => handleCheckout(post('/api/voice-checkout', {}), US, deps);
const total = (v: string) => data.set('voice-checkouts', { data: v, etag: `e${++n}` });
const before = made;
total(`${capDay()}:49`);
ok('the 50th checkout of the day is allowed', (await start()).status === 200 && made === before + 1);
let c = await start();
ok('the 51st is refused, nothing goes to Stripe, and the refusal is counted once', c.status === 429 && (await c.json()).error === 'full' && made === before + 1 && (await counted('voice.checkout.capped')) === 1);
total(`${capDay()}:70`);
ok('a total already over the cap is refused', (await start()).status === 429 && made === before + 1);
total('2000-01-01:50');
ok('a new day starts again', (await start()).status === 200 && made === before + 2);
process.env.VOICE_DAILY_CHECKOUTS = '1';
ok('VOICE_DAILY_CHECKOUTS changes the cap', (await start()).status === 429 && made === before + 2);
delete process.env.VOICE_DAILY_CHECKOUTS;
const broken = { getWithMetadata: async () => { throw new Error('down'); }, set: async () => { throw new Error('down'); } };
ok('if the total cannot be read, nothing goes to Stripe', (await start({ ...checkout, store: broken })).status === 503 && made === before + 2);

// A well-formed code that was never granted is counted, and the decoys are asked about it.
Object.assign(process.env, { DECOY_URL: 'https://hp.example', DECOY_SECRET: 's' });
const asked: { kind: string; code_hash: string }[] = [];
const fake = codeFor('code-secret', 'ref_fake');
const mistyped = codeFor('code-secret', 'ref_typo');
const real = codeFor('code-secret', 'ref_real');
await grant(store, real);
audio = () => new Response(new Uint8Array([1]), { status: 200, headers: { 'Content-Type': 'audio/mpeg' } });
const fakeHash = createHash('sha256').update(`tripwire|nenya_voice|${fake}`).digest('hex');
const probe = (code: string) => handleSpeak(post('/api/speak', { text, proof: voiceProof('ticket', 'venice', text), code }), US, {
  fetch: (async (url: string, init?: RequestInit) => {
    if (new URL(String(url)).hostname !== 'hp.example') return audio();
    const body = JSON.parse(String(init!.body));
    asked.push(body);
    return Response.json({ tripwire: body.code_hash === fakeHash });
  }) as typeof fetch,
  store, voice: store,
});
const unknownBefore = await counted('voice.code.unknown');
let a = await probe(fake);
ok('a fake gets the ordinary answer, one unknown count and one decoy count', a.status === 402 && (await a.json()).error === 'balance' && (await counted('voice.code.unknown')) === unknownBefore + 1 && (await counted('decoy.code-tried.voice')) === 1 && asked[0].kind === 'nenya_voice' && asked[0].code_hash === fakeHash);
ok('a mistyped code adds to the unknown total only', (await probe(mistyped)).status === 402 && (await counted('voice.code.unknown')) === unknownBefore + 2 && (await counted('decoy.code-tried.voice')) === 1);
const askedBefore = asked.length;
ok('a real code counts nothing and is not sent to the decoys', (await probe(real)).status === 200 && (await counted('voice.code.unknown')) === unknownBefore + 2 && asked.length === askedBefore);
delete process.env.DECOY_URL;
delete process.env.DECOY_SECRET;
