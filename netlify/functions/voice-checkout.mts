// Starts a $5 voice-pack purchase on Stripe's page (docs/superpowers/specs/2026-12-29-paid-ai-voice-design.md). Off unless VOICE_SALES is set.
// Nothing is stored or logged here. Stripe's Link is the seller and collects the buyer's details on its own page.
import Stripe from 'stripe';
import { regionDecision, type HostGeo } from '../../src/lib/coachRegion.ts';
import { hostAllowed } from '../../src/lib/originHosts.ts';
import { checkoutParams, salesMode } from '../../src/lib/voiceSales.ts';

const ROUTE = '/api/voice-checkout';
const json = (status: number, body: object): Response => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

interface Deps { create: (params: Stripe.Checkout.SessionCreateParams) => Promise<{ url: string | null }> }

export async function handleCheckout(req: Request, netlify: { geo?: HostGeo } | undefined, deps: Deps): Promise<Response> {
  if (new URL(req.url).pathname !== ROUTE) return json(404, { error: 'not found' });
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (salesMode(process.env) === 'off') return json(503, { error: 'off' });
  if (regionDecision(netlify?.geo) === 'denied') return json(403, { error: 'region' });
  let from: URL | null = null;
  try { from = new URL(req.headers.get('origin') ?? ''); } catch { from = null; }
  if (!from || !hostAllowed(from.hostname, process.env.COACH_EXTRA_HOSTS)) return json(403, { error: 'origin' });
  try {
    const session = await deps.create(checkoutParams(from.origin, process.env.VOICE_CODE_SECRET!, undefined, undefined, salesMode(process.env) === 'live'));
    return session.url ? json(200, { url: session.url }) : json(502, { error: 'checkout' });
  } catch (e) {
    console.error(`voice-checkout: ${(e as { type?: string }).type ?? 'failed'}`);
    return json(502, { error: 'checkout' });
  }
}

export default (req: Request, netlify?: { geo?: HostGeo }): Promise<Response> =>
  handleCheckout(req, netlify, { create: (params) => new Stripe(process.env.STRIPE_SECRET_KEY!).checkout.sessions.create(params) });

export const config = { path: '/api/voice-checkout', rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
