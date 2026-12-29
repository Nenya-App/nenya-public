// A private monthly copy of the plain daily totals (src/lib/counters.ts), so the yearly report has the numbers even if the daily keys are ever tidied away. It holds only what
// the daily totals already hold: counts by event name and day, and the day the copy was made. No visitor data exists in it to copy. One copy a month, never overwritten.
import { capDay } from './dailyCap.ts';
import { isKnownEvent, readRange, type RangeStore } from './counters.ts';

export interface MonthlyCopy {
  month: string;
  savedOn: string;
  days: Record<string, Record<string, number>>;
}

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
export const monthKey = (month: string): string => `monthly/${month}`;

/** The Minnesota month before the one `now` falls in, as YYYY-MM (the day turns over at midnight there, like the daily totals). */
export function monthBefore(now = new Date()): string {
  const [y, m] = capDay(now).split('-').map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
}

/** Every day of a month, as YYYY-MM-DD. */
export function daysOfMonth(month: string): string[] {
  if (!MONTH.test(month)) return [];
  const [y, m] = month.split('-').map(Number);
  const n = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return Array.from({ length: n }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);
}

export interface MonthStore extends RangeStore {
  getWithMetadata(key: string, opts: { type: 'text' }): Promise<{ data: string; etag?: string } | null>;
  set(key: string, value: string, opts: { onlyIfNew: true } | { onlyIfMatch: string }): Promise<{ modified: boolean }>;
}

/** Saves one month's totals. 'exists' leaves an earlier copy alone; 'empty' saves nothing when there is nothing to keep; 'refused' is a malformed month. */
export async function saveMonth(store: MonthStore, month: string, now = new Date()): Promise<'saved' | 'exists' | 'empty' | 'refused'> {
  if (!MONTH.test(month)) return 'refused';
  if (await store.getWithMetadata(monthKey(month), { type: 'text' })) return 'exists';
  const raw = await readRange(store, daysOfMonth(month));
  const days: Record<string, Record<string, number>> = {};
  for (const [d, events] of Object.entries(raw)) {
    const kept = Object.fromEntries(Object.entries(events).filter(([e, n]) => isKnownEvent(e) && Number.isFinite(n)));
    if (Object.keys(kept).length) days[d] = kept;
  }
  if (Object.keys(days).length === 0) return 'empty';
  const copy: MonthlyCopy = { month, savedOn: capDay(now), days };
  const res = await store.set(monthKey(month), JSON.stringify(copy), { onlyIfNew: true });
  return res.modified ? 'saved' : 'exists';
}

/** A saved month, or null when there is none (or the month is malformed). */
export async function readMonth(store: Pick<MonthStore, 'getWithMetadata'>, month: string): Promise<MonthlyCopy | null> {
  if (!MONTH.test(month)) return null;
  try {
    const cur = await store.getWithMetadata(monthKey(month), { type: 'text' });
    return cur ? (JSON.parse(cur.data) as MonthlyCopy) : null;
  } catch {
    return null;
  }
}
