// After paying: checks the payment and hands the page its voice code (docs/superpowers/specs/2026-12-29-paid-ai-voice-design.md).
// A card from outside the United States is refunded here. The code and the session id are never logged.
import Stripe from 'stripe';
import { getStore } from '@netlify/blobs';
import { hostAllowed, storeNameFrom } from '../../src/lib/originHosts.ts';
import { salesMode, settle, type SalesStripe } from '../../src/lib/voiceSales.ts';
import type { CounterStore } from '../../src/lib/dailyCap.ts';

const ROUTE = '/api/voice-claim';
const json = (status: number, body: object): Response => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

interface Deps { stripe: () => SalesStripe; store: () => CounterStore }

export async function handleClaim(req: Request, deps: Deps): Promise<Response> {
  if (new URL(req.url).pathname !== ROUTE) return json(404, { error: 'not found' });
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (salesMode(process.env) === 'off') return json(503, { error: 'off' });
  let host = '';
  try { host = new URL(req.headers.get('origin') ?? '').hostname; } catch { host = ''; }
  if (!hostAllowed(host, process.env.COACH_EXTRA_HOSTS)) return json(403, { error: 'origin' });
  let session: unknown;
  try { session = ((await req.json()) as { session?: unknown }).session; } catch { return json(400, { error: 'json' }); }
  if (typeof session !== 'string' || !/^cs_(test|live)_[A-Za-z0-9]{1,200}$/.test(session)) return json(400, { error: 'session' });
  try {
    const result = await settle(session, { stripe: deps.stripe(), store: deps.store(), secret: process.env.VOICE_CODE_SECRET! });
    if (result.status !== 'granted') return json(200, result);
    return json(200, result.shown ? { status: 'granted', code: result.code } : { status: 'granted' });
  } catch (e) {
    console.error(`voice-claim: ${(e as { type?: string }).type ?? 'failed'}`);
    return json(502, { error: 'claim' });
  }
}

export default (req: Request): Promise<Response> =>
  handleClaim(req, {
    stripe: () => new Stripe(process.env.STRIPE_SECRET_KEY!),
    store: () => getStore({ name: `${storeNameFrom(process.env.COACH_STORE_NAME)}-voice`, consistency: 'strong' }) as unknown as CounterStore,
  });

export const config = { path: '/api/voice-claim', rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
