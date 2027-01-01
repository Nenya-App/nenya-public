// Selling the AI voice (docs/superpowers/specs/2026-12-29-paid-ai-voice-design.md): the code and its balance, and what a paid Checkout Session is allowed to become.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';
import { USE_STEPS } from '../src/lib/voiceInstructions.ts';
import { PACK_CHARS, balanceOf, codeFor, giveBack, grant, normalizeCode, spend, voidCode } from '../src/lib/voiceBalance.ts';
import { checkoutParams, salesMode, settle, type SalesStripe } from '../src/lib/voiceSales.ts';

function memory() {
  const data = new Map<string, { data: string; etag: string }>();
  let n = 0;
  return {
    data,
    getWithMetadata: async (k: string) => data.get(k) ?? null,
    set: async (k: string, v: string, o?: { onlyIfMatch?: string; onlyIfNew?: boolean }) => {
      const cur = data.get(k);
      if ((o?.onlyIfNew && cur) || (o?.onlyIfMatch && cur?.etag !== o.onlyIfMatch)) return { modified: false };
      data.set(k, { data: v, etag: `e${++n}` });
      return { modified: true };
    },
  };
}

const NOW = 1_800_000_000;
function fake(over: { session?: object; charge?: object; details?: object } = {}) {
  const refunds: { params: any; options: any }[] = [];
  const charge = { amount_refunded: 0, disputed: false, payment_method_details: over.details ?? { type: 'card', card: { country: 'US' } }, ...over.charge };
  const session = { id: 'cs_test_1', status: 'complete', payment_status: 'paid', currency: 'usd', amount_subtotal: 500, created: NOW - 60, metadata: { product: 'voice', voice_ref: 'ref_1' }, payment_intent: { id: 'pi_1', latest_charge: charge }, ...over.session };
  const stripe: SalesStripe = {
    paymentIntents: { retrieve: async () => ({ metadata: { voice_ref: 'ref_1' } }) as any },
    checkout: { sessions: { retrieve: async () => session as any } },
    refunds: { create: async (params: any, options: any) => { refunds.push({ params, options }); charge.amount_refunded = 500; return {}; } },
  };
  return { stripe, refunds };
}
const deps = (stripe: SalesStripe, store = memory()) => ({ stripe, store, secret: 'code-secret', now: () => NOW });

const code = codeFor('code-secret', 'ref_1');
ok('the code is readable, repeatable and tied to the secret', /^NVA(-[0-9A-HJKMNP-TV-Z]{5}){4}$/.test(code) && code === codeFor('code-secret', 'ref_1') && code !== codeFor('other', 'ref_1'), code);
ok('a code typed loosely is understood', normalizeCode(`  ${code.toLowerCase().replace(/-/g, ' ')} `) === code && normalizeCode('NVA-12345') === null && normalizeCode(7) === null);

{
  const store = memory();
  const { stripe, refunds } = fake();
  const a = await settle('cs_test_1', deps(stripe, store));
  const b = await settle('cs_test_1', deps(stripe, store));
  ok('a paid US card gets a code, and asking twice gives one balance', a.status === 'granted' && b.status === 'granted' && a.code === code && a.shown && store.data.size === 1 && (await balanceOf(store, code)) === PACK_CHARS && refunds.length === 0);
  ok('nothing about the buyer or the code is in the store', [...store.data.entries()].every(([k, v]) => !k.includes(code) && !k.includes('pi_1') && v.data === String(PACK_CHARS)));
  await spend(store, code, 10);
  const c = await settle('cs_test_1', deps(stripe, store));
  ok('a used code is not shown again', c.status === 'granted' && !c.shown);
}
{
  const r = await settle('cs_test_1', deps(fake({ session: { created: NOW - 3601 } }).stripe));
  ok('after an hour the code is not shown again', r.status === 'granted' && !r.shown);
}
{
  const store = memory();
  const { stripe, refunds } = fake({ details: { type: 'card', card: { country: 'CA' } } });
  const a = await settle('cs_test_1', deps(stripe, store));
  const b = await settle('cs_test_1', deps(stripe, store));
  ok('a card from outside the US is refunded once and gets nothing', a.status === 'refused' && b.status === 'refused' && refunds.length === 1 && refunds[0].params.payment_intent === 'pi_1' && refunds[0].options.idempotencyKey === 'refund-voice-pi_1' && store.data.size === 0);
}
for (const details of [{ type: 'card', card: { country: null } }, { type: 'link' }]) {
  const { stripe, refunds } = fake({ details });
  ok(`a ${details.type} payment with no readable card country is refunded`, (await settle('cs_test_1', deps(stripe))).status === 'refused' && refunds.length === 1);
}
ok('a US territory card is accepted', (await settle('cs_test_1', deps(fake({ details: { type: 'card', card: { country: 'PR' } } }).stripe))).status === 'granted');
ok('Cash App Pay, which is US only, is accepted', (await settle('cs_test_1', deps(fake({ details: { type: 'cashapp' } }).stripe))).status === 'granted');
{
  const { stripe, refunds } = fake({ session: { currency: 'cad' } });
  ok('another currency is refunded', (await settle('cs_test_1', deps(stripe))).status === 'refused' && refunds.length === 1);
}
for (const [name, over] of [['another product', { session: { metadata: {} } }], ['another amount', { session: { amount_subtotal: 100 } }], ['a session with no code reference', { session: { metadata: { product: 'voice' } } }]] as const) {
  const { stripe, refunds } = fake(over);
  const store = memory();
  ok(`${name} gets nothing and is left alone`, (await settle('cs_test_1', deps(stripe, store))).status === 'refused' && refunds.length === 0 && store.data.size === 0);
}
for (const charge of [{ amount_refunded: 100 }, { disputed: true }]) {
  const store = memory();
  ok('a refunded or disputed charge gets no code', (await settle('cs_test_1', deps(fake({ charge }).stripe, store))).status === 'refused' && store.data.size === 0);
}
ok('an unfinished payment waits', (await settle('cs_test_1', deps(fake({ session: { status: 'open', payment_status: 'unpaid', payment_intent: null } }).stripe))).status === 'pending');
{
  const store = memory();
  await voidCode(store, code);
  await grant(store, code);
  ok('a code voided before it was granted stays empty', (await balanceOf(store, code)) === 0 && !(await spend(store, code, 1)));
}
{
  const store = memory();
  await grant(store, code);
  const results = await Promise.all([spend(store, code, 60_000), spend(store, code, 60_000)]);
  ok('two tabs cannot spend more than the balance', results.filter(Boolean).length === 1 && (await balanceOf(store, code)) === 40_000);
  await giveBack(store, code, 60_000);
  ok('characters come back, never above the pack', (await balanceOf(store, code)) === PACK_CHARS);
  await voidCode(store, code);
  await giveBack(store, code, 500);
  ok('nothing comes back to a voided code', (await balanceOf(store, code)) === 0);
  ok('an unknown code has no balance', (await balanceOf(store, codeFor('code-secret', 'pi_2'))) === null);
}

ok('sales are off unless switched on', salesMode({}) === 'off' && salesMode({ VOICE_SALES: 'on', STRIPE_SECRET_KEY: 'sk_test_x', VOICE_CODE_SECRET: 's' }) === 'off');
ok('test mode needs a key and a code secret, and refuses a live key', salesMode({ VOICE_SALES: 'test', STRIPE_SECRET_KEY: 'sk_test_x', VOICE_CODE_SECRET: 's' }) === 'test' && salesMode({ VOICE_SALES: 'test', STRIPE_SECRET_KEY: 'sk_live_x', VOICE_CODE_SECRET: 's' }) === 'off' && salesMode({ VOICE_SALES: 'test', STRIPE_SECRET_KEY: 'rk_live_x', VOICE_CODE_SECRET: 's' }) === 'off' && salesMode({ VOICE_SALES: 'test', STRIPE_SECRET_KEY: 'sk_test_x' }) === 'off');

const p = checkoutParams('https://nenya.biz', 'code-secret', NOW, 'ref_1') as any;
ok('the session is a $5 Managed Payments sale returning in the fragment, with nothing Managed Payments refuses', p.mode === 'payment' && p.managed_payments.enabled === true && p.line_items[0].price_data.unit_amount === 500 && p.line_items[0].price_data.currency === 'usd' && p.line_items[0].price_data.tax_behavior === 'exclusive' && p.metadata.product === 'voice' && p.success_url === 'https://nenya.biz/coach#voice={CHECKOUT_SESSION_ID}' && !('payment_method_types' in p) && !('capture_method' in p.payment_intent_data) && !('adaptive_pricing' in p));
ok('buyers can enter a discount code, in the sandbox and live alike', p.allow_promotion_codes === true && checkoutParams('https://nenya.biz', 'a'.repeat(32), undefined, undefined, true).allow_promotion_codes === true);
ok('the code is on the item line, so Stripe\'s invoice carries it, and the payment remembers which code it was', p.line_items[0].price_data.product_data.name === `Nenya AI voice, 100,000 characters. Code ${code} (US cards only)` && p.metadata.voice_ref === 'ref_1' && p.payment_intent_data.metadata.voice_ref === 'ref_1');
ok('the payment page is asked for the site\'s dark background, gold and nearest font, the same for every buyer', JSON.stringify(p.branding_settings) === JSON.stringify({ background_color: '#1A1512', button_color: '#D4AF87', font_family: 'inter', border_style: 'rounded' }));
const about = p.line_items[0].price_data.product_data.description ?? '';
ok('the description says how to use it, that unlike the free voice it sends the words away, and where it does not work', ['nenya.biz/coach', 'free', 'sends the words', 'sealed chat', 'GreenPT'].every((s) => about.includes(s)));
ok('it opens with the words leaving for an AI service, since Stripe cuts the description off after about two lines', about.startsWith('The AI voice sends the words being read to an AI service'));
const two = [checkoutParams('https://nenya.biz', 'code-secret') as any, checkoutParams('https://nenya.biz', 'code-secret') as any];
const liveP = checkoutParams('https://nenya.biz', 'code-secret', NOW, 'ref_1', true) as any;
ok('a live buyer has to tick that they agree to the terms; a test sale does not ask, since the sandbox has no Terms address', liveP.consent_collection?.terms_of_service === 'required' && !('consent_collection' in p));
ok('each checkout gets its own code', two[0].metadata.voice_ref !== two[1].metadata.voice_ref);

const coach = readFileSync(new URL('../src/coach/ReadAloud.tsx', import.meta.url), 'utf8').replaceAll('&rsquo;', '’');
const labels = ['Read replies aloud', 'AI voice (paid)', 'Voice code', 'Use code', 'Read this aloud'];
ok('the buyer\'s instructions use the coach\'s own labels', labels.every((l) => coach.includes(l) && USE_STEPS.join(' ').includes(`“${l}”`)));

// The two tiers. A null tier means tiers are off: exactly what is sold today.
const at = (tier: 'basic' | 'premium' | null, live = false) => checkoutParams('https://nenya.biz', 'code-secret', NOW, 'ref_1', live, tier) as any;
const item = (params: any) => params.line_items[0].price_data;
const premiumCode = codeFor('code-secret', 'ref_1', 'premium');
const prem = at('premium');
ok('a premium checkout is $8, says Premium, and carries the premium code', item(prem).unit_amount === 800 && item(prem).product_data.name === `Nenya AI voice Premium, 100,000 characters. Code ${premiumCode} (US cards only)` && premiumCode.startsWith('NVP-'), item(prem).product_data.name);
ok('the session and the payment remember it was premium', prem.metadata.voice_tier === 'premium' && prem.metadata.voice_ref === 'ref_1' && prem.payment_intent_data.metadata.voice_tier === 'premium' && prem.payment_intent_data.metadata.voice_ref === 'ref_1');
const bas = at('basic');
ok('a basic checkout is $5, says Basic, and is remembered as basic', item(bas).unit_amount === 500 && item(bas).product_data.name === `Nenya AI voice Basic, 100,000 characters. Code ${code} (US cards only)` && bas.metadata.voice_tier === 'basic' && bas.payment_intent_data.metadata.voice_tier === 'basic', item(bas).product_data.name);
ok('with tiers off the checkout is exactly today\u2019s', JSON.stringify(at(null)) === JSON.stringify(p) && !('voice_tier' in p.metadata) && !('voice_tier' in p.payment_intent_data.metadata) && item(p).product_data.description === about);
ok('each tier\u2019s description adds what it includes to today\u2019s words', item(bas).product_data.description === `${about} Basic includes the Basic voices of each AI service.` && item(prem).product_data.description === `${about} Premium includes the Premium voices and the Basic voices of each AI service.`);
ok('a tiered checkout has nothing Managed Payments refuses', [bas, at('premium', true)].every((q) => ['custom_text', 'invoice_creation', 'payment_method_types', 'automatic_tax', 'adaptive_pricing'].every((k) => !(k in q)) && !('statement_descriptor' in q.payment_intent_data) && !('receipt_email' in q.payment_intent_data)));

const tiered = (voice_tier: string, amount_subtotal: number) => fake({ session: { amount_subtotal, metadata: { product: 'voice', voice_ref: 'ref_1', voice_tier } } });
{
  const store = memory();
  const r = await settle('cs_test_1', deps(tiered('premium', 800).stripe, store));
  ok('a paid premium session gets the premium code', r.status === 'granted' && r.code === premiumCode && r.shown && (await balanceOf(store, premiumCode)) === PACK_CHARS && (await balanceOf(store, code)) === null);
}
{
  const r = await settle('cs_test_1', deps(tiered('basic', 500).stripe));
  ok('a paid basic session gets the basic code', r.status === 'granted' && r.code === code);
}
for (const [name, tier, amount] of [['premium at the basic price', 'premium', 500], ['basic at the premium price', 'basic', 800], ['an unknown tier', 'gold', 500]] as const) {
  const { stripe, refunds } = tiered(tier, amount);
  const store = memory();
  ok(`${name} gets nothing and is left alone`, (await settle('cs_test_1', deps(stripe, store))).status === 'refused' && store.data.size === 0 && refunds.length === 0);
}
{
  const store = memory();
  const r = await settle('cs_test_1', deps(fake().stripe, store));
  ok('a session begun before tiers, with no voice_tier, still settles as basic', r.status === 'granted' && r.code === code);
}
