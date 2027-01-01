// The self-serve refund (owner, 2027-01-01): only an unused pack, within 30 days, and the code stops working before the money goes back.
import { ok } from './helpers.mts';
import { PACK_CHARS, balanceOf, codeFingerprint, codeFor, grant, spend, voidCode } from '../src/lib/voiceBalance.ts';
import { refundUnused } from '../src/lib/voiceRefund.ts';
import { checkoutParams } from '../src/lib/voiceSales.ts';
import { handleRefund } from '../netlify/functions/voice-refund.mts';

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

const NOW = 1_800_000_000;
const DAY = 86_400;
let refunds: any[] = [];
let queries: string[] = [];
function fake(over: { charge?: object; found?: boolean; fail?: boolean } = {}) {
  const intent = { id: 'pi_1', latest_charge: { created: NOW - DAY, amount_refunded: 0, disputed: false, ...over.charge } };
  return {
    paymentIntents: { search: async (p: { query: string }) => { queries.push(p.query); return { data: over.found === false ? [] : [intent] } as any; } },
    refunds: { create: async (p: any, o: any) => { if (over.fail) throw new Error('stripe down'); refunds.push([p, o]); return {}; } },
  };
}
let made = 0;
const fresh = async () => { const code = codeFor('s', `ref_${++made}`); await grant(store, code); refunds = []; queries = []; return code; };
const run = (code: string, over?: Parameters<typeof fake>[0]) => refundUnused(code, { stripe: fake(over), store, now: () => NOW });

const p: any = checkoutParams('https://nenya.biz', 's', NOW, 'ref_x');
const marked = codeFor('s', 'ref_x');
ok('the payment carries a one-way fingerprint of its code, not the code', p.payment_intent_data.metadata.voice_code_hash === codeFingerprint(marked) && !JSON.stringify(p.payment_intent_data.metadata).includes(marked.slice(4)));

let code = await fresh();
let r = await run(code.toLowerCase().replace(/-/g, ' '));
ok('an unused pack is refunded in full, found by its fingerprint, and the code stops', r.status === 'refunded' && refunds[0][0].payment_intent === 'pi_1' && !('amount' in refunds[0][0]) && queries[0].includes(codeFingerprint(code)) && !queries[0].includes(code) && await balanceOf(store, code) === 0 && !(await spend(store, code, 1)));

code = await fresh();
await spend(store, code, 1);
r = await run(code);
ok('one character used: refused, nothing refunded, the rest stays', r.status === 'refused' && r.reason === 'used' && refunds.length === 0 && await balanceOf(store, code) === PACK_CHARS - 1);

code = await fresh();
r = await run(code, { charge: { created: NOW - 30 * DAY - 1 } });
ok('after 30 days: refused', r.status === 'refused' && r.reason === 'too-old' && refunds.length === 0 && await balanceOf(store, code) === PACK_CHARS);

code = await fresh();
r = await run(code, { charge: { amount_refunded: 100 } });
ok('already refunded or disputed: refused and the code stops', r.status === 'refused' && r.reason === 'reversed' && refunds.length === 0 && await balanceOf(store, code) === 0);

code = await fresh();
await voidCode(store, code);
r = await run(code);
ok('a code already ended is not refunded again', r.status === 'refused' && r.reason === 'reversed' && refunds.length === 0);

code = await fresh();
ok('no payment with that code, or not a code at all', (await run(code, { found: false }) as any).reason === 'not-found' && (await run("x' OR metadata['a']:'b") as any).reason === 'not-found' && queries.length === 1 && await balanceOf(store, code) === PACK_CHARS);

code = await fresh();
const threw = await run(code, { fail: true }).then(() => false, () => true);
ok('if Stripe fails, the pack is given back', threw && await balanceOf(store, code) === PACK_CHARS && await spend(store, code, 1));

const post = (body: unknown, origin = 'https://nenya.biz') => new Request('https://nenya.biz/api/voice-refund', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(body) });
const deps = { stripe: () => fake(), store: () => store };
delete process.env.VOICE_SALES;
ok('the endpoint is off unless sales are on', (await handleRefund(post({ code: 'x' }), deps)).status === 503);
Object.assign(process.env, { VOICE_SALES: 'test', STRIPE_SECRET_KEY: 'sk_test_x', VOICE_CODE_SECRET: 's' });
ok('another site and a missing code are refused', (await handleRefund(post({ code: 'x' }, 'https://example.com'), deps)).status === 403 && (await handleRefund(post({}), deps)).status === 400);
code = await fresh();
await spend(store, code, 5);
const res = await handleRefund(post({ code }), { stripe: () => fake({ charge: { created: Math.floor(Date.now() / 1000) } }), store: () => store });
ok('the endpoint answers with the outcome and is never cached', res.status === 200 && (await res.json()).reason === 'used' && res.headers.get('cache-control') === 'no-store');
