// Selling the voice pack through Stripe Managed Payments (docs/superpowers/specs/2026-12-29-paid-ai-voice-design.md). Managed Payments cannot
// hold a payment first, so the card is charged and, if it is not from the United States, refunded.
import { randomBytes } from 'node:crypto';
import type Stripe from 'stripe';
import { COACH_COUNTRIES } from './coachRegion.ts';
import { PACK_CHARS, balanceOf, codeFingerprint, codeFor, grant } from './voiceBalance.ts';
import type { CounterStore } from './dailyCap.ts';
import { PRICE_CENTS, type Tier } from './voiceCatalog.ts';

const SHOW_SECONDS = 3600;
/** General electronically supplied services: eligible for Managed Payments. The owner chose to keep it (2026-12-29). */
const TAX_CODE = 'txcd_10000000';
/** Shown under the item name on Stripe's page. Claim nothing about how it sounds: nobody has tested that. */
const DESCRIPTION = 'The AI voice sends the words being read to an AI service to make the sound. Your device\u2019s own voice is free and stays on your device. Paste your code into the coach at nenya.biz/coach to have its replies read aloud in the AI voice. Spaces and punctuation count as characters. It does not work in the sealed chat or with GreenPT.';
/** One more sentence for a tiered pack: what it includes, and nothing about how the voices sound. */
const INCLUDES: Record<Tier, string> = {
  basic: 'Basic includes the Basic voices of each AI service.',
  premium: 'Premium includes the Premium voices and the Basic voices of each AI service.',
};
/** The site's dark background and its gold (in the sandbox the Pay button stayed Link's green, though Stripe accepts the gold). Stripe has none of the site's fonts; Inter is the nearest to Manrope. Never the buyer's session colors: nothing about them goes to Stripe. */
const BRANDING: Stripe.Checkout.SessionCreateParams.BrandingSettings = { background_color: '#1A1512', button_color: '#D4AF87', font_family: 'inter', border_style: 'rounded' };

export type SalesMode = 'off' | 'test' | 'live';

/** Off unless VOICE_SALES says test or live and the keys are there. A live key works only when it says live. */
export function salesMode(env: Record<string, string | undefined>): SalesMode {
  const mode = env.VOICE_SALES;
  if ((mode !== 'test' && mode !== 'live') || !env.STRIPE_SECRET_KEY || !env.VOICE_CODE_SECRET) return 'off';
  return mode === 'test' && !/^(sk|rk)_test_/.test(env.STRIPE_SECRET_KEY) ? 'off' : mode;
}

/**
 * The code is made before the payment, so its item line can carry it onto Stripe's invoice. It is worked out from a random reference kept on the
 * payment, and does nothing until a US payment is settled. A null tier means tiers are off.
 */
export function checkoutParams(origin: string, secret: string, now = Math.floor(Date.now() / 1000), ref = randomBytes(16).toString('hex'), live = false, tier: Tier | null = null): Stripe.Checkout.SessionCreateParams {
  const bought: Tier = tier ?? 'basic';
  const title = tier === null ? 'Nenya AI voice' : `Nenya AI voice ${tier === 'premium' ? 'Premium' : 'Basic'}`;
  const code = codeFor(secret, ref, bought);
  const name = `${title}, ${PACK_CHARS.toLocaleString('en-US')} characters. Code ${code} (US cards only)`;
  const description = tier === null ? DESCRIPTION : `${DESCRIPTION} ${INCLUDES[tier]}`;
  const kept: Record<string, string> = tier === null ? { voice_ref: ref } : { voice_ref: ref, voice_tier: tier };
  return {
    mode: 'payment',
    managed_payments: { enabled: true },
    branding_settings: BRANDING,
    // Codes are made in the Stripe Dashboard. A 100% code would take no card payment, and settle() grants nothing without one.
    allow_promotion_codes: true,
    // Live only: Stripe refuses the session without a Terms address in its public details, and the sandbox cannot store one.
    ...(live ? { consent_collection: { terms_of_service: 'required' as const } } : {}),
    line_items: [{ quantity: 1, price_data: { currency: 'usd', unit_amount: PRICE_CENTS[bought], tax_behavior: 'exclusive', product_data: { name, description, tax_code: TAX_CODE } } }],
    metadata: { product: 'voice', ...kept },
    payment_intent_data: { metadata: { ...kept, voice_code_hash: codeFingerprint(code) } },
    expires_at: now + 31 * 60, // Stripe's shortest is 30 minutes
    // Stripe's form sits on our own page, /voice, and comes back to the code screen.
    ui_mode: 'embedded_page',
    return_url: `${origin}/coach#voice={CHECKOUT_SESSION_ID}`,
  };
}

export interface SalesStripe {
  checkout: { sessions: { retrieve: (id: string, params?: Stripe.Checkout.SessionRetrieveParams) => Promise<Stripe.Checkout.Session> } };
  paymentIntents: { retrieve: (id: string) => Promise<Stripe.PaymentIntent> };
  refunds: { create: (params: Stripe.RefundCreateParams, options?: Stripe.RequestOptions) => Promise<unknown> };
}

export type Settled =
  | { status: 'granted'; code: string; shown: boolean }
  | { status: 'pending' }
  | { status: 'refused'; reason: 'not-voice' | 'reversed' | 'outside-us' };

function fromUs(details: Stripe.Charge.PaymentMethodDetails | null): boolean {
  if (details?.type === 'cashapp') return true; // Cash App Pay is US only
  const country = details?.card?.country;
  return !!country && COACH_COUNTRIES.includes(country);
}

/** Looks at a finished Checkout Session and grants, refunds or waits. Safe to run again and again: the return page and the webhook both call it. */
export async function settle(sessionId: string, deps: { stripe: SalesStripe; store: CounterStore; secret: string; now?: () => number }): Promise<Settled> {
  const session = await deps.stripe.checkout.sessions.retrieve(sessionId, { expand: ['payment_intent.latest_charge'] });
  const ref = session.metadata?.voice_ref;
  // A session begun before there were tiers says none: it is Basic.
  const tier = session.metadata?.voice_tier ?? 'basic';
  if (session.metadata?.product !== 'voice' || !ref || (tier !== 'basic' && tier !== 'premium') || session.amount_subtotal !== PRICE_CENTS[tier]) return { status: 'refused', reason: 'not-voice' };
  const intent = session.payment_intent;
  if (session.status !== 'complete' || session.payment_status !== 'paid' || !intent || typeof intent === 'string') return { status: 'pending' };
  const charge = intent.latest_charge;
  if (!charge || typeof charge === 'string') return { status: 'pending' };
  if (charge.disputed || charge.amount_refunded > 0) return { status: 'refused', reason: 'reversed' };
  if (session.currency !== 'usd' || !fromUs(charge.payment_method_details)) {
    await deps.stripe.refunds.create({ payment_intent: intent.id }, { idempotencyKey: `refund-voice-${intent.id}` });
    return { status: 'refused', reason: 'outside-us' };
  }
  const code = codeFor(deps.secret, ref, tier);
  await grant(deps.store, code);
  const now = deps.now?.() ?? Math.floor(Date.now() / 1000);
  return { status: 'granted', code, shown: now - session.created <= SHOW_SECONDS && (await balanceOf(deps.store, code)) === PACK_CHARS };
}
