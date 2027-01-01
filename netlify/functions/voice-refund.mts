// A buyer asks for their money back with their voice code (src/lib/voiceRefund.ts). The code is never logged.
import Stripe from 'stripe';
import { getStore } from '@netlify/blobs';
import { hostAllowed, storeNameFrom } from '../../src/lib/originHosts.ts';
import { salesMode } from '../../src/lib/voiceSales.ts';
import { refundUnused, type RefundStripe } from '../../src/lib/voiceRefund.ts';
import type { CounterStore } from '../../src/lib/dailyCap.ts';

const ROUTE = '/api/voice-refund';
const json = (status: number, body: object): Response => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

interface Deps { stripe: () => RefundStripe; store: () => CounterStore }

export async function handleRefund(req: Request, deps: Deps): Promise<Response> {
  if (new URL(req.url).pathname !== ROUTE) return json(404, { error: 'not found' });
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (salesMode(process.env) === 'off') return json(503, { error: 'off' });
  let host = '';
  try { host = new URL(req.headers.get('origin') ?? '').hostname; } catch { host = ''; }
  if (!hostAllowed(host, process.env.COACH_EXTRA_HOSTS)) return json(403, { error: 'origin' });
  const code = ((await req.json().catch(() => null)) as { code?: unknown } | null)?.code;
  if (typeof code !== 'string' || !code || code.length > 80) return json(400, { error: 'code' });
  try {
    return json(200, await refundUnused(code, { stripe: deps.stripe(), store: deps.store() }));
  } catch (e) {
    console.error(`voice-refund: ${(e as { type?: string }).type ?? 'failed'}`);
    return json(502, { error: 'refund' });
  }
}

export default (req: Request): Promise<Response> =>
  handleRefund(req, {
    stripe: () => new Stripe(process.env.STRIPE_SECRET_KEY!),
    store: () => getStore({ name: `${storeNameFrom(process.env.COACH_STORE_NAME)}-voice`, consistency: 'strong' }) as unknown as CounterStore,
  });

export const config = { path: '/api/voice-refund', rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
