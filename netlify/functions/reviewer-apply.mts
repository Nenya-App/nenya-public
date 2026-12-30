// "Ask for a reviewer code" (docs/reviewer-applications-design.md). POST: the form's fields and the tick that accepts the agreement. The application is kept in the private store
// until the owner decides it (admin page, /api/witnessed-review) or 30 days pass (the daily cleanup), and nothing is sent to anyone. The answer is the same whether or not the
// person has applied before. A connection may send a few a day (one-way daily code), and everyone together APPLY_PER_DAY. Off unless REVIEWER_APPLY=on and COACH_REVIEW=on. Only plain counts are logged.
import { randomBytes } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { hostAllowed, storeNameFrom } from '../../src/lib/originHosts.ts';
import { addCount } from '../../src/lib/counters.ts';
import { takeDaily, type CounterStore } from '../../src/lib/dailyCap.ts';
import { addConnectionTurn, allowanceReached } from '../../src/lib/connectionLimit.ts';
import { APPLY_PER_CONNECTION, APPLY_PER_DAY, APPLY_TOTAL_KEY, applicationKey, applyCode, parseApplication } from '../../src/lib/reviewerApply.ts';

let storeOverride: unknown = null;
export const __useStoreForTests = (s: unknown): void => {
  storeOverride = s;
};
const store = () => (storeOverride ?? getStore(storeNameFrom(process.env.COACH_STORE_NAME))) as ReturnType<typeof getStore>;
const json = (status: number, body: unknown): Response => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const count = async (event: string) => {
  try {
    await addCount(store() as unknown as CounterStore, event);
  } catch {
    /* a count is never worth failing a request */
  }
};

export default async (req: Request, context?: { ip?: string }): Promise<Response> => {
  if (process.env.REVIEWER_APPLY !== 'on' || process.env.COACH_REVIEW !== 'on') return json(404, { error: 'off' });
  if (req.method !== 'POST') return json(405, { error: 'method' });
  let originHost = '';
  try {
    originHost = new URL(req.headers.get('origin') || '').hostname;
  } catch {
    originHost = '';
  }
  if (!hostAllowed(originHost, process.env.COACH_EXTRA_HOSTS)) return json(403, { error: 'origin' });
  let body: { name?: unknown; email?: unknown; about?: unknown; over18?: unknown; agree?: unknown; version?: unknown; website?: unknown };
  try {
    body = await req.json();
  } catch {
    return json(400, { error: 'json' });
  }
  if (typeof body.website === 'string' && body.website !== '') {
    await count('reviewer.apply.bot-field'); // the hidden field: a person never fills it
    return json(200, { ok: true });
  }
  const parsed = parseApplication(body);
  if (!('application' in parsed)) return json(400, { error: parsed.error });

  const st = store();
  const code = applyCode(process.env.COACH_IP_SECRET, context?.ip);
  try {
    if (code && (await allowanceReached(st as unknown as CounterStore, code, APPLY_PER_CONNECTION))) {
      await count('reviewer.apply.limited');
      return json(429, { error: 'limit' });
    }
    if (!(await takeDaily(st as unknown as CounterStore, APPLY_TOTAL_KEY, APPLY_PER_DAY))) {
      await count('reviewer.apply.capped');
      return json(429, { error: 'full' });
    }
    if (code) await addConnectionTurn(st as unknown as CounterStore, code);
    await st.setJSON(applicationKey(randomBytes(8).toString('hex')), parsed.application);
  } catch {
    return json(503, { error: 'store' });
  }
  await count('reviewer.apply.received');
  return json(200, { ok: true });
};

export const config = {
  path: '/api/reviewer-apply',
  rateLimit: { windowLimit: 6, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
