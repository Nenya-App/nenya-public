// Starts a voice-pack purchase for Stripe's form on /voice (docs/superpowers/specs/2026-12-29-paid-ai-voice-design.md). Off unless VOICE_SALES is set.
// With VOICE_TIERS on, the page says which tier (docs/superpowers/specs/2026-12-30-voice-tiers-design.md); no tier means Basic.
// At most a set number of checkouts a day, for everyone together; only plain daily numbers are kept here, and nothing about the visitor is stored or logged.
// Stripe's Link is the seller and collects the buyer's details on its own page.
import Stripe from 'stripe';
import { getStore } from '@netlify/blobs';
import { addCount } from '../../src/lib/counters.ts';
import { takeDaily, type CounterStore } from '../../src/lib/dailyCap.ts';
import { regionDecision, type HostGeo } from '../../src/lib/coachRegion.ts';
import { hostAllowed, storeNameFrom } from '../../src/lib/originHosts.ts';
import { checkoutParams, salesMode } from '../../src/lib/voiceSales.ts';
import type { Tier } from '../../src/lib/voiceCatalog.ts';

const ROUTE = '/api/voice-checkout';
const json = (status: number, body: object): Response => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

interface Deps { create: (params: Stripe.Checkout.SessionCreateParams) => Promise<{ client_secret: string | null }>; store: CounterStore }
const DEFAULT_DAILY_CHECKOUTS = 50;

export async function handleCheckout(req: Request, netlify: { geo?: HostGeo } | undefined, deps: Deps): Promise<Response> {
  if (new URL(req.url).pathname !== ROUTE) return json(404, { error: 'not found' });
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (salesMode(process.env) === 'off') return json(503, { error: 'off' });
  if (regionDecision(netlify?.geo) === 'denied') return json(403, { error: 'region' });
  let from: URL | null = null;
  try { from = new URL(req.headers.get('origin') ?? ''); } catch { from = null; }
  if (!from || !hostAllowed(from.hostname, process.env.COACH_EXTRA_HOSTS)) return json(403, { error: 'origin' });
  let tier: Tier | null = null;
  if (process.env.VOICE_TIERS === 'on') {
    const body = (await req.json().catch(() => null)) as { tier?: unknown } | null;
    const asked = body?.tier === undefined ? 'basic' : body.tier;
    if (!body || (asked !== 'basic' && asked !== 'premium')) return json(400, { error: 'tier' });
    tier = asked;
  } else {
    // Tiers off: any body buys the one pack there is, except a page with the tiers on asking for Premium, which must not be charged for Basic.
    const body = (await req.json().catch(() => null)) as { tier?: unknown } | null;
    if (body?.tier === 'premium') return json(409, { error: 'tier' });
  }
  const set = Number(process.env.VOICE_DAILY_CHECKOUTS);
  try {
    if (!(await takeDaily(deps.store, 'voice-checkouts', Number.isInteger(set) && set > 0 ? set : DEFAULT_DAILY_CHECKOUTS))) {
      await addCount(deps.store, 'voice.checkout.capped');
      return json(429, { error: 'full' });
    }
  } catch {
    console.error('voice-checkout: could not read the daily total');
    return json(503, { error: 'store' });
  }
  try {
    const session = await deps.create(checkoutParams(from.origin, process.env.VOICE_CODE_SECRET!, undefined, undefined, salesMode(process.env) === 'live', tier));
    return session.client_secret ? json(200, { clientSecret: session.client_secret }) : json(502, { error: 'checkout' });
  } catch (e) {
    console.error(`voice-checkout: ${(e as { type?: string }).type ?? 'failed'}`);
    return json(502, { error: 'checkout' });
  }
}

export default (req: Request, netlify?: { geo?: HostGeo }): Promise<Response> =>
  handleCheckout(req, netlify, {
    create: (params) => new Stripe(process.env.STRIPE_SECRET_KEY!).checkout.sessions.create(params),
    store: getStore(storeNameFrom(process.env.COACH_STORE_NAME)) as unknown as CounterStore,
  });

export const config = { path: '/api/voice-checkout', rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
