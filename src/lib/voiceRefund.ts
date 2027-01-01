// A refund a buyer asks for on the site: only an unused pack, within 30 days of buying (the Terms). The whole price goes back.
import type Stripe from 'stripe';
import { codeFingerprint, holdUnused, normalizeCode, releaseHold, voidCode } from './voiceBalance.ts';
import type { CounterStore } from './dailyCap.ts';

export const REFUND_DAYS = 30;

export interface RefundStripe {
  paymentIntents: { search: (params: Stripe.PaymentIntentSearchParams) => Promise<{ data: Stripe.PaymentIntent[] }> };
  refunds: { create: (params: Stripe.RefundCreateParams, options?: Stripe.RequestOptions) => Promise<unknown> };
}

export type Refunded = { status: 'refunded' } | { status: 'refused'; reason: 'not-found' | 'used' | 'too-old' | 'reversed' };
const refused = (reason: 'not-found' | 'used' | 'too-old' | 'reversed'): Refunded => ({ status: 'refused', reason });

export async function refundUnused(typed: unknown, deps: { stripe: RefundStripe; store: CounterStore; now?: () => number }): Promise<Refunded> {
  const code = normalizeCode(typed);
  if (!code) return refused('not-found');
  const found = await deps.stripe.paymentIntents.search({ query: `metadata['voice_code_hash']:'${codeFingerprint(code)}'`, expand: ['data.latest_charge'], limit: 1 });
  const intent = found.data[0];
  const charge = intent?.latest_charge;
  if (!intent || !charge || typeof charge === 'string') return refused('not-found');
  if (charge.disputed || charge.amount_refunded > 0) {
    await voidCode(deps.store, code);
    return refused('reversed');
  }
  const now = deps.now?.() ?? Math.floor(Date.now() / 1000);
  if (now - charge.created > REFUND_DAYS * 86_400) return refused('too-old');
  const held = await holdUnused(deps.store, code);
  if (held !== 'held') return refused(held === 'used' ? 'used' : held === 'void' ? 'reversed' : 'not-found');
  try {
    await deps.stripe.refunds.create({ payment_intent: intent.id }, { idempotencyKey: `refund-voice-${intent.id}` });
  } catch (e) {
    await releaseHold(deps.store, code);
    throw e;
  }
  await voidCode(deps.store, code);
  return { status: 'refunded' };
}
