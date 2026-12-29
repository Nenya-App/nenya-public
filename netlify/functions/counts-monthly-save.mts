// Once a month, on the 1st: keeps a private copy of the month before's plain daily totals (src/lib/monthlySave.ts), for the yearly report. It reads and writes the site's own
// private store only and calls no outside service. Off unless COUNTS_MONTHLY_SAVE is "on". The copy is never overwritten, so a run that repeats does no harm.
import { getStore } from '@netlify/blobs';
import { storeNameFrom } from '../../src/lib/originHosts.ts';
import { monthBefore, saveMonth, type MonthStore } from '../../src/lib/monthlySave.ts';

let storeOverride: ReturnType<typeof getStore> | null = null;
export const __useStoreForTests = (s: unknown): void => { storeOverride = s as ReturnType<typeof getStore> | null; };
const store = () => storeOverride ?? getStore(storeNameFrom(process.env.COACH_STORE_NAME));

export default async (): Promise<Response> => {
  if (process.env.COUNTS_MONTHLY_SAVE !== 'on') return new Response('off', { status: 200 });
  const result = await saveMonth(store() as unknown as MonthStore, monthBefore());
  return new Response(result, { status: 200 });
};

// Literal values on purpose: Netlify reads this block by static analysis.
export const config = { schedule: '30 10 1 * *' };
