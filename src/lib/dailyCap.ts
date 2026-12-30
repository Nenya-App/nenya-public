// A single anonymous counter: how many coach turns were used today, across all visitors. It holds no
// visitor data at all, only "<date>:<count>", and is the brake on the Venice bill. The cost follows turns,
// so turns are what is counted. Only a conversation's first exchange can be refused; ones already under way
// finish, and their turns are still counted.

/** The slice of a Netlify Blobs store this needs, so it can be tested with a fake. */
export interface CounterStore {
  getWithMetadata(key: string, opts: { type: 'text' }): Promise<{ data: string; etag?: string } | null>;
  set(key: string, value: string, opts: { onlyIfNew: true } | { onlyIfMatch: string }): Promise<{ modified: boolean }>;
}

/** 500 turns a day: the same ceiling as 100 full conversations of five exchanges. */
export const DEFAULT_DAILY_CAP = 500;
const KEY = 'daily-count';
/** The counter's name; with the provider picker on, each service has its own (src/lib/coachProvider.ts, dailyCountKey). */
const ATTEMPTS = 8;

/** Today's date in Minnesota, where the day is meant to turn over. */
export const capDay = (now = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(now);

/** Cap from the COACH_DAILY_CAP variable when it is a positive whole number, else the default. */
export const capFromEnv = (raw: string | undefined): number => {
  const n = Number(raw);
  return raw && Number.isInteger(n) && n > 0 ? n : DEFAULT_DAILY_CAP;
};

/**
 * Counts one turn. With `enforce` (a conversation's first exchange), returns false when the day's cap has been
 * reached and counts nothing; without it (a conversation under way), the turn is always allowed and counted.
 * Conditional writes keep two simultaneous requests from taking the same count, and a burst that keeps colliding
 * is refused when enforcing. If the store itself fails, the visitor is let through, because an outage here should
 * not lock people out of a breathing tool.
 */
export async function countTurn(store: CounterStore, cap: number, enforce: boolean, now = new Date(), key = KEY): Promise<boolean> {
  const day = capDay(now);
  try {
    for (let i = 0; i < ATTEMPTS; i++) {
      const cur = await store.getWithMetadata(key, { type: 'text' });
      const [d, c] = (cur?.data ?? '').split(':');
      const count = d === day ? Number(c) || 0 : 0;
      if (enforce && count >= cap) return false;
      const value = `${day}:${count + 1}`;
      const res = cur?.etag
        ? await store.set(key, value, { onlyIfMatch: cur.etag })
        : await store.set(key, value, { onlyIfNew: true });
      if (res.modified) return true;
    }
    // Still losing the race after several tries means a burst of simultaneous starts, which is the pattern the cap
    // exists for. Refuse a new conversation; a turn already under way is allowed (and left uncounted).
    return !enforce;
  } catch {
    return true;
  }
}

/** Whether a new conversation would be refused today, without counting anything. A store that fails reads as not reached, as in countTurn. */
export async function capReached(store: CounterStore, cap: number, now = new Date(), key = KEY): Promise<boolean> {
  try {
    const cur = await store.getWithMetadata(key, { type: 'text' });
    const [d, c] = (cur?.data ?? '').split(':');
    return (d === capDay(now) ? Number(c) || 0 : 0) >= cap;
  } catch {
    return false;
  }
}

/**
 * Takes one from a day's total for everyone, for things that cost money or a person's time. Unlike countTurn it
 * does not let a request through when the store fails: it throws, and the caller refuses. False means the day is full.
 */
export async function takeDaily(store: CounterStore, key: string, cap: number, now = new Date()): Promise<boolean> {
  const day = capDay(now);
  for (let i = 0; i < ATTEMPTS; i++) {
    const cur = await store.getWithMetadata(key, { type: 'text' });
    const [d, c] = (cur?.data ?? '').split(':');
    const count = d === day ? Number(c) || 0 : 0;
    if (count >= cap) return false;
    const res = await store.set(key, `${day}:${count + 1}`, cur?.etag ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (res.modified) return true;
  }
  return false;
}
