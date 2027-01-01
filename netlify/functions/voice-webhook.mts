// Stripe's messages about voice purchases: a finished payment (for a tab that was closed) and a refund or dispute, which empties the code.
// The signature is checked on the raw body. Nothing from the message is logged.
import Stripe from 'stripe';
import { getStore } from '@netlify/blobs';
import { storeNameFrom } from '../../src/lib/originHosts.ts';
import { codeFor, voidCode } from '../../src/lib/voiceBalance.ts';
import { salesMode, settle, type SalesStripe } from '../../src/lib/voiceSales.ts';
import type { CounterStore } from '../../src/lib/dailyCap.ts';

const ROUTE = '/api/voice-webhook';
const reply = (status: number): Response => new Response(null, { status });

interface Deps { verify: (body: string, signature: string, secret: string) => Stripe.Event; stripe: () => SalesStripe; store: () => CounterStore }

export async function handleWebhook(req: Request, deps: Deps): Promise<Response> {
  if (new URL(req.url).pathname !== ROUTE) return reply(404);
  if (req.method !== 'POST') return reply(405);
  const hook = process.env.STRIPE_WEBHOOK_SECRET;
  if (salesMode(process.env) === 'off' || !hook) return reply(503);
  let event: Stripe.Event;
  try { event = deps.verify(await req.text(), req.headers.get('stripe-signature') ?? '', hook); } catch { return reply(400); }
  const secret = process.env.VOICE_CODE_SECRET!;
  try {
    if (event.type === 'checkout.session.completed' && event.data.object.metadata?.product === 'voice') {
      await settle(event.data.object.id, { stripe: deps.stripe(), store: deps.store(), secret });
    } else if (event.type === 'charge.refunded' || event.type === 'charge.dispute.created') {
      const intent = event.data.object.payment_intent;
      const id = typeof intent === 'string' ? intent : intent?.id;
      // The payment holds the reference its code came from; anything without one is not a voice pack.
      const kept = id ? (await deps.stripe().paymentIntents.retrieve(id)).metadata : undefined;
      if (kept?.voice_ref) await voidCode(deps.store(), codeFor(secret, kept.voice_ref, kept.voice_tier === 'premium' ? 'premium' : 'basic'));
    }
    return reply(200);
  } catch (e) {
    console.error(`voice-webhook: ${event.type} ${(e as { type?: string }).type ?? 'failed'}`);
    return reply(500); // Stripe sends it again
  }
}

export default (req: Request): Promise<Response> => {
  const stripe = (): Stripe => new Stripe(process.env.STRIPE_SECRET_KEY!);
  return handleWebhook(req, {
    verify: (body, signature, secret) => stripe().webhooks.constructEvent(body, signature, secret),
    stripe,
    store: () => getStore({ name: `${storeNameFrom(process.env.COACH_STORE_NAME)}-voice`, consistency: 'strong' }) as unknown as CounterStore,
  });
};

export const config = { path: '/api/voice-webhook' };
