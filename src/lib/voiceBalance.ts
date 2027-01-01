// A voice code and what is left on it (docs/superpowers/specs/2026-12-29-paid-ai-voice-design.md). The code is worked out from the payment, so it is
// never stored: the store holds a number under a one-way hash of the code. No name, email, payment id or words.
import { createHash, createHmac } from 'node:crypto';
import type { CounterStore } from './dailyCap.ts';
import { PACK_CHARS } from './voicePack.ts';
import { CODE_ALPHABET, formatCode, normalizeCode, tierOfCode, type Tier } from './voiceCatalog.ts';

export { PACK_CHARS, normalizeCode, tierOfCode };
// The tiers are worked out separately, so editing a code's prefix gives a code that does not exist.
export function codeFor(secret: string, ref: string, tier: Tier = 'basic'): string {
  const bytes = createHmac('sha256', secret).update(tier === 'premium' ? `voice-code|premium|${ref}` : `voice-code|${ref}`).digest();
  return formatCode(Array.from(bytes.subarray(0, 20), (b) => CODE_ALPHABET[b % 32]).join(''), tier);
}

const keyFor = (code: string): string => `voice-${createHash('sha256').update(code).digest('hex')}`;
const VOIDED = 'void';
const HELD = 'held'; // while a refund is being made: nothing can be spent

/** Kept on the payment in Stripe, so a refund can find it from the code alone. One-way, and not the key the balance is filed under. */
export const codeFingerprint = (code: string): string => createHash('sha256').update(`voice-refund|${code}`).digest('hex');

export async function grant(store: CounterStore, code: string): Promise<void> {
  await store.set(keyFor(code), String(PACK_CHARS), { onlyIfNew: true });
}

/** Characters left; 0 for a voided code; null for a code that was never granted. */
export async function balanceOf(store: CounterStore, code: string): Promise<number | null> {
  const cur = await store.getWithMetadata(keyFor(code), { type: 'text' });
  return cur ? Number(cur.data) || 0 : null;
}

/** Changes the number with compare-and-set, so two requests at once cannot both use the same characters. */
async function change(store: CounterStore, code: string, next: (left: number) => number | null): Promise<boolean> {
  for (let i = 0; i < 4; i++) {
    const cur = await store.getWithMetadata(keyFor(code), { type: 'text' });
    if (!cur || cur.data === VOIDED || cur.data === HELD) return false;
    const to = next(Number(cur.data) || 0);
    if (to === null) return false;
    if ((await store.set(keyFor(code), String(to), { onlyIfMatch: cur.etag })).modified) return true;
  }
  return false;
}

export const spend = (store: CounterStore, code: string, n: number): Promise<boolean> => change(store, code, (left) => (n > left ? null : left - n));
export const giveBack = (store: CounterStore, code: string, n: number): Promise<boolean> => change(store, code, (left) => Math.min(PACK_CHARS, left + n));

/** Stops an unused pack being spent before its money goes back. 'held' also for one a failed try left held. */
export async function holdUnused(store: CounterStore, code: string): Promise<'held' | 'used' | 'void' | 'unknown'> {
  for (let i = 0; i < 4; i++) {
    const cur = await store.getWithMetadata(keyFor(code), { type: 'text' });
    if (!cur) return 'unknown';
    if (cur.data === VOIDED) return 'void';
    if (cur.data === HELD) return 'held';
    if (Number(cur.data) !== PACK_CHARS) return 'used';
    if ((await store.set(keyFor(code), HELD, { onlyIfMatch: cur.etag })).modified) return 'held';
  }
  throw new Error('voice: could not hold a code');
}

/** The refund failed: the pack is whole again, unless it has been voided meanwhile. */
export async function releaseHold(store: CounterStore, code: string): Promise<void> {
  const cur = await store.getWithMetadata(keyFor(code), { type: 'text' });
  if (cur?.data === HELD) await store.set(keyFor(code), String(PACK_CHARS), { onlyIfMatch: cur.etag });
}

/** After a refund or dispute. Written even if nothing was granted yet, so a late grant cannot bring it back. */
export async function voidCode(store: CounterStore, code: string): Promise<void> {
  for (let i = 0; i < 4; i++) {
    const cur = await store.getWithMetadata(keyFor(code), { type: 'text' });
    if (cur?.data === VOIDED) return;
    if ((await store.set(keyFor(code), VOIDED, cur?.etag ? { onlyIfMatch: cur.etag } : { onlyIfNew: true })).modified) return;
  }
  throw new Error('voice: could not void a code'); // the webhook answers 500 and Stripe sends it again
}
