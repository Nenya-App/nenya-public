// The usage totals, for the site owner only. Answers to the owner's token (the header x-nenya-owner; only the
// token's SHA-256 is in COACH_OWNER_TOKEN_HASH) or to a signed-in Netlify Identity user with the Owner role. It returns plain daily totals (see src/lib/counters.ts): numbers by
// event name and day, and nothing else. A wrong or missing token gets the same bare 401, whatever the reason.
import { getStore } from '@netlify/blobs';
import { noticeDecoyCode } from '../../src/lib/decoyCheck.ts';
import { ALL_EVENTS, addCount, readRange, recentDays, type RangeStore } from '../../src/lib/counters.ts';
import { capDay, type CounterStore } from '../../src/lib/dailyCap.ts';
import { getUser } from '@netlify/identity';
import { ownerAllowed } from '../../src/lib/ownerGate.ts';
import { readMonth } from '../../src/lib/monthlySave.ts';
import { storeNameFrom } from '../../src/lib/originHosts.ts';

const ROUTE = '/api/stats';

// Tests give the function a fake store; in production this is always the Netlify store.
let storeOverride: ReturnType<typeof getStore> | null = null;
export const __useStoreForTests = (s: unknown): void => {
  storeOverride = s as ReturnType<typeof getStore> | null;
};
const privateStore = () => storeOverride ?? getStore(storeNameFrom(process.env.COACH_STORE_NAME));

// Tests give the function a fixed answer for "who is signed in"; in production this asks Netlify Identity.
let userOverride: (() => Promise<{ roles?: string[] } | null>) | null = null;
export const __useUserForTests = (f: (() => Promise<{ roles?: string[] } | null>) | null): void => {
  userOverride = f;
};
// The owner token in the header, or a signed-in Identity user with the Owner role (see src/lib/ownerGate.ts).
const allowed = (req: Request): Promise<boolean> => ownerAllowed(req, (userOverride ?? getUser) as () => Promise<{ roles?: unknown } | null>, (t) =>
  noticeDecoyCode('nenya_owner', t, (e) => addCount(privateStore() as unknown as CounterStore, e)),
);

const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export default async (req: Request): Promise<Response> => {
  const url = new URL(req.url);
  if (url.pathname !== ROUTE) return json(404, { error: 'not found' });
  if (req.method !== 'GET') return json(405, { error: 'method' });
  if (!(await allowed(req))) return json(401, { error: 'no' });

  // A month's saved copy (src/lib/monthlySave.ts), for the yearly report: ?month=YYYY-MM. Same owner check as above.
  const month = url.searchParams.get('month');
  if (month) {
    const saved = await readMonth(privateStore() as unknown as Parameters<typeof readMonth>[0], month);
    return saved ? json(200, saved) : json(404, { error: 'none' });
  }
  const asked = Number.parseInt(url.searchParams.get('days') ?? '', 10);
  const n = Math.min(60, Math.max(1, Number.isFinite(asked) ? asked : 30));
  const days = recentDays(n);
  try {
    const store = privateStore() as unknown as RangeStore;
    const counts = await readRange(store, days);
    // The site-wide running count holds only today's number (it starts again each day).
    let todayTurns: number | undefined;
    try {
      // One counter, or one per service when the provider picker is on (docs/provider-picker-scope.md): today's turns are all of them added.
      for (const key of ['daily-count', 'daily-count-venice', 'daily-count-workers-ai', 'daily-count-greenpt']) {
        const cur = await store.getWithMetadata(key, { type: 'text' });
        const [d, c] = (cur?.data ?? '').split(':');
        if (d === capDay()) todayTurns = (todayTurns ?? 0) + (Number(c) || 0);
      }
    } catch {
      /* not shown */
    }
    // Receipt counts are kept per signing key, so the keys that appear are added to the list.
    const extra = [...new Set(Object.values(counts).flatMap((c) => Object.keys(c)))].filter((e) => !ALL_EVENTS.includes(e)).sort();
    return json(200, { generatedAt: new Date().toISOString(), days, events: [...ALL_EVENTS, ...extra], counts, todayTurns });
  } catch {
    return json(502, { error: 'store' });
  }
};

// Literal values on purpose: Netlify reads this block by static analysis. Keep `path` in step with ROUTE above.
export const config = {
  path: '/api/stats',
  rateLimit: {
    windowLimit: 30,
    windowSize: 60,
    aggregateBy: ['ip', 'domain'],
  },
};
