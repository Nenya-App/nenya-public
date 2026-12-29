// Turns k-ID's adult check into the coach's pass (src/lib/kidCheck.ts, docs/age-check.md).
// The page sends a one-time claim token (or, while k-ID waits on the visitor, our signed ticket). We ask k-ID with the secret key and, if
// the visitor is an adult, set the pass cookie. Nothing is stored: no token, request number, session, address or email is kept or logged.
import { hostAllowed } from '../../src/lib/originHosts.ts';
import { kidConfig, claimCheck, ticketCheck } from '../../src/lib/kidCheck.ts';
import { passCookie } from '../../src/lib/agePass.ts';

const ROUTE = '/api/age-pass';
const json = (status: number, body: unknown, cookie?: string): Response => {
  const h = new Headers({ 'content-type': 'application/json', 'cache-control': 'no-store' });
  if (cookie) h.append('set-cookie', cookie);
  return new Response(JSON.stringify(body), { status, headers: h });
};

export default async (req: Request, _ctx?: unknown, deps: { fetch?: typeof fetch; now?: number } = {}): Promise<Response> => {
  if (new URL(req.url).pathname !== ROUTE) return json(404, { error: 'not found' });
  if (req.method !== 'POST') return json(405, { error: 'method' });
  if (process.env.AGE_CHECK !== 'on') return json(503, { error: 'off' });
  let originHost = '';
  try {
    const o = req.headers.get('origin');
    originHost = o ? new URL(o).hostname : '';
  } catch {
    originHost = '';
  }
  if (!hostAllowed(originHost, process.env.COACH_EXTRA_HOSTS)) return json(403, { error: 'origin' });
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) return json(415, { error: 'type' });
  const text = await req.text();
  if (text.length > 2048) return json(413, { error: 'size' });
  let body: { claimToken?: unknown; ticket?: unknown };
  try {
    body = JSON.parse(text);
  } catch {
    return json(400, { error: 'json' });
  }
  const cfg = kidConfig(process.env);
  if (!cfg) return json(503, { error: 'config' });
  const f = deps.fetch ?? fetch;
  const now = deps.now ?? Date.now();
  const r = body.ticket !== undefined ? await ticketCheck(f, cfg, body.ticket, now) : await claimCheck(f, cfg, body.claimToken, now);
  if (r.status === 'pass') return json(200, { status: 'pass' }, passCookie(r.pass));
  if (r.status === 'pending') return json(200, { status: 'pending', ticket: r.ticket });
  if (r.status === 'fail') return json(200, { status: 'fail' });
  return json(502, { status: 'error' });
};

// Literal values on purpose: Netlify reads this block by static analysis. Keep `path` in step with ROUTE above.
export const config = { path: '/api/age-pass', rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
