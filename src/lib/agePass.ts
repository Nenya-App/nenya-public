// The coach's adult pass: what the server keeps after k-ID has checked that a visitor is an adult (docs/age-check.md).
//
// Nenya has no accounts, so the pass is a small signed cookie and carries no identity: an expiry and a random value, nothing else. It is
// Secure, SameSite=Strict, and sent only to /api/. It is not HttpOnly, so "Forget me" and Emergency Exit can erase it on the device without
// sending anything. The server alone makes and checks it.
// A second kind of signed value, the "ticket", is the page's receipt while k-ID is still waiting on the visitor's own check; it holds the
// k-ID request number so the server can ask k-ID again without trusting a number the page makes up.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { AGE_COOKIE, clearedCookie } from './ageCookie.ts';

export { AGE_COOKIE, clearedCookie };
export const PASS_DAYS = 30;
export const TICKET_MINUTES = 120;
/** Nenya's own floor for the coach, whatever age k-ID's check reports for the place the visitor is in. */
export const COACH_MIN_AGE = 18;

type Kind = 'pass' | 'ticket';
type Payload = { k: Kind; exp: number; n: string; cid?: string };

const b64 = (b: Buffer | string): string => Buffer.from(b).toString('base64url');

function mac(body: string, secret: string): Buffer {
  return createHmac('sha256', secret).update(body).digest();
}

export function signValue(kind: Kind, secret: string, now: number, ttlMs: number, cid?: string): string {
  const payload: Payload = { k: kind, exp: now + ttlMs, n: randomBytes(9).toString('base64url'), ...(cid ? { cid } : {}) };
  const body = b64(JSON.stringify(payload));
  return `${body}.${b64(mac(body, secret))}`;
}

/** The payload if the value is genuine, of the stated kind and not expired; otherwise null. */
export function readValue(value: string | null | undefined, kind: Kind, secret: string | undefined, now: number): Payload | null {
  secret = secret?.trim(); // signing trims it (src/lib/kidCheck.ts), so verifying must too
  if (!value || !secret || secret.length < 16) return null;
  const parts = value.split('.');
  if (parts.length !== 2 || parts[0].length > 600) return null;
  const want = mac(parts[0], secret);
  let got: Buffer;
  try {
    got = Buffer.from(parts[1], 'base64url');
  } catch {
    return null;
  }
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  try {
    const p = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8')) as Payload;
    if (p.k !== kind || typeof p.exp !== 'number' || p.exp <= now) return null;
    if (kind === 'ticket' && (typeof p.cid !== 'string' || !p.cid)) return null;
    return p;
  } catch {
    return null;
  }
}

export const makePass = (secret: string, now = Date.now()): string => signValue('pass', secret, now, PASS_DAYS * 86_400_000);
export const makeTicket = (secret: string, challengeId: string, now = Date.now()): string => signValue('ticket', secret, now, TICKET_MINUTES * 60_000, challengeId);

/** The cookie's value from a Cookie header, or null. */
export function cookieValue(header: string | null | undefined, name = AGE_COOKIE): string | null {
  if (!header) return null;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim() || null;
  }
  return null;
}

export const hasValidPass = (req: Request, secret: string | undefined, now = Date.now()): boolean => !!readValue(cookieValue(req.headers.get('cookie')), 'pass', secret, now);

export function passCookie(value: string): string {
  return `${AGE_COOKIE}=${value}; Max-Age=${PASS_DAYS * 86_400}; Path=/api/; Secure; SameSite=Strict`;
}

/** The age k-ID's check reports now: the verified birth date if there is one, otherwise the age at the check plus the whole years since. */
export function ageNow(v: { verifiedAge?: unknown; verifiedAt?: unknown; verifiedDob?: unknown } | null | undefined, now = Date.now()): number | null {
  if (!v) return null;
  const today = new Date(now);
  if (typeof v.verifiedDob === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v.verifiedDob)) {
    const d = new Date(v.verifiedDob.slice(0, 10) + 'T00:00:00Z');
    if (Number.isNaN(d.getTime())) return null;
    let age = today.getUTCFullYear() - d.getUTCFullYear();
    const before = today.getUTCMonth() < d.getUTCMonth() || (today.getUTCMonth() === d.getUTCMonth() && today.getUTCDate() < d.getUTCDate());
    if (before) age--;
    return age;
  }
  if (typeof v.verifiedAge === 'number' && Number.isFinite(v.verifiedAge) && typeof v.verifiedAt === 'string') {
    const at = new Date(v.verifiedAt);
    if (Number.isNaN(at.getTime())) return null;
    let years = today.getUTCFullYear() - at.getUTCFullYear();
    const before = today.getUTCMonth() < at.getUTCMonth() || (today.getUTCMonth() === at.getUTCMonth() && today.getUTCDate() < at.getUTCDate());
    if (before) years--;
    return v.verifiedAge + Math.max(0, years);
  }
  return null;
}
