// The writing helper's limits: five suggestions a day, and it closes one hour after the first one. A refused or failed try does not count (only a shown suggestion is recorded).
// The count lives on the device only, in one small record, so clearing the browser resets it; the server's own daily limit for each connection stays behind it.

export const HELPER_DAILY_LIMIT = 5;
export const HELPER_WINDOW_MS = 60 * 60 * 1000;
export const HELPER_USE_KEY = 'nenya.helper.use.v1';

export interface HelperUse {
  day: string; // the local date the first suggestion was shown
  firstAt: number;
  used: number;
}

export type HelperStatus = { open: true; left: number } | { open: false; why: 'used-up' | 'hour' };

/** The visitor's own calendar day, so "a day" is the day they feel. */
export function dayKey(now: number): string {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function helperStatus(use: HelperUse | null, now: number): HelperStatus {
  if (!use || use.day !== dayKey(now)) return { open: true, left: HELPER_DAILY_LIMIT };
  if (use.used >= HELPER_DAILY_LIMIT) return { open: false, why: 'used-up' };
  if (now - use.firstAt >= HELPER_WINDOW_MS) return { open: false, why: 'hour' };
  return { open: true, left: HELPER_DAILY_LIMIT - use.used };
}

/** One shown suggestion. The first of the day starts the hour. */
export function recordUse(use: HelperUse | null, now: number): HelperUse {
  if (!use || use.day !== dayKey(now)) return { day: dayKey(now), firstAt: now, used: 1 };
  return { ...use, used: use.used + 1 };
}

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function loadUse(store: Store | null): HelperUse | null {
  try {
    const v = JSON.parse(store?.getItem(HELPER_USE_KEY) ?? 'null');
    return v && typeof v.day === 'string' && Number.isFinite(v.firstAt) && Number.isInteger(v.used) && v.used >= 0 ? { day: v.day, firstAt: v.firstAt, used: v.used } : null;
  } catch {
    return null;
  }
}

export function saveUse(store: Store | null, use: HelperUse): void {
  try {
    store?.setItem(HELPER_USE_KEY, JSON.stringify(use));
  } catch {
    /* private mode or full: the limit then lasts for this visit only */
  }
}

const HELP_LINE = 'If something is weighing on you, talk with a grown-up or someone else you trust. In the US, you can call or text 988 any time.';
export const HELPER_CLOSING_USED = `That was the fifth one. The breathing tool is below.\n${HELP_LINE}`;
export const HELPER_CLOSING_HOUR = `The writing helper has closed for now. It stays open for one hour at a time. The breathing tool is below.\n${HELP_LINE}`;

export const HELPER_GREETING = 'This is an AI writing helper, not a person. You can use it five times today.';
export const HELPER_GREETING_MORE = 'Write what happened in your own words, and it will suggest a clearer way to say it. If you’d like help finding words, there’s a list below the box.';
