// A voice code and what is left on it (docs/superpowers/specs/2026-12-29-paid-ai-voice-design.md). The code is worked out from the payment, so it is
// never stored: the store holds a number under a one-way hash of the code. No name, email, payment id or words.
import { createHash, createHmac } from 'node:crypto';
import type { CounterStore } from './dailyCap.ts';
import { PACK_CHARS } from './voicePack.ts';
import { tierOfCode, type Tier } from './voiceCatalog.ts';

export { PACK_CHARS, tierOfCode };
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // no I, L, O or U: they are misread
const format = (body: string, tier: Tier): string => `${tier === 'premium' ? 'NVP' : 'NVA'}-${body.match(/.{5}/g)!.join('-')}`;

// The tiers are worked out separately, so editing a code's prefix gives a code that does not exist.
export function codeFor(secret: string, ref: string, tier: Tier = 'basic'): string {
  const bytes = createHmac('sha256', secret).update(tier === 'premium' ? `voice-code|premium|${ref}` : `voice-code|${ref}`).digest();
  return format(Array.from(bytes.subarray(0, 20), (b) => ALPHABET[b % 32]).join(''), tier);
}

export function normalizeCode(raw: unknown): string | null {
  if (typeof raw !== 'string' || raw.length > 80) return null;
  let body = raw.toUpperCase().replace(/[\s-]/g, '');
  let tier: Tier = 'basic';
  // Only a 23-character code carries a prefix: a bare 20-character one may itself begin NVA or NVP.
  if (body.length === 23 && /^NV[AP]/.test(body)) {
    if (body.startsWith('NVP')) tier = 'premium';
    body = body.slice(3);
  }
  body = body.replace(/O/g, '0').replace(/[IL]/g, '1');
  return body.length === 20 && [...body].every((c) => ALPHABET.includes(c)) ? format(body, tier) : null;
}

const keyFor = (code: string): string => `voice-${createHash('sha256').update(code).digest('hex')}`;
const VOIDED = 'void';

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
    if (!cur || cur.data === VOIDED) return false;
    const to = next(Number(cur.data) || 0);
    if (to === null) return false;
    if ((await store.set(keyFor(code), String(to), { onlyIfMatch: cur.etag })).modified) return true;
  }
  return false;
}

export const spend = (store: CounterStore, code: string, n: number): Promise<boolean> => change(store, code, (left) => (n > left ? null : left - n));
export const giveBack = (store: CounterStore, code: string, n: number): Promise<boolean> => change(store, code, (left) => Math.min(PACK_CHARS, left + n));

/** After a refund or dispute. Written even if nothing was granted yet, so a late grant cannot bring it back. */
export async function voidCode(store: CounterStore, code: string): Promise<void> {
  for (let i = 0; i < 4; i++) {
    const cur = await store.getWithMetadata(keyFor(code), { type: 'text' });
    if (cur?.data === VOIDED) return;
    if ((await store.set(keyFor(code), VOIDED, cur?.etag ? { onlyIfMatch: cur.etag } : { onlyIfNew: true })).modified) return;
  }
  throw new Error('voice: could not void a code'); // the webhook answers 500 and Stripe sends it again
}
