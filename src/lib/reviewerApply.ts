// Reviewer applications (docs/reviewer-applications-design.md): a person asks for a reviewer code on the site, and the owner approves or declines on the admin page.
// Approving makes a random code, keeps only its SHA-256 (src/lib/reviewerCodes.ts looks it up), and shows the code to the owner once. Nothing here sends a message.
// Off unless REVIEWER_APPLY=on (server) and VITE_REVIEWER_APPLY=on (build).
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { capDay } from './dailyCap.ts';
import { connectionKey } from './connectionLimit.ts';
import { REVIEWER_AGREEMENT_VERSION } from './reviewerAgreement.ts';
import { eachOnItsOwn } from './deletionJobs.ts';

/** Days a new code lasts unless the owner chooses otherwise (1 to 365, or 0 for no expiry). */
export const DEFAULT_CODE_DAYS = 30;

import { APPLY_KEEP_DAYS, LIMITS } from './reviewerApplyLimits.ts';
export { APPLY_KEEP_DAYS, LIMITS };
/** Applications one connection may send in a day. */
export const APPLY_PER_CONNECTION = 3;
/** Applications kept in a day from everyone together (owner, 2026-12-29), so rotating addresses cannot bury the queue. */
export const APPLY_PER_DAY = 10;
export const APPLY_TOTAL_KEY = 'reviewer-apply-count';

export const APPLY_PREFIX = 'reviewer-apply/';
export const CODE_PREFIX = 'reviewer-code/';
export const applicationKey = (id: string): string => `${APPLY_PREFIX}${id}`;
export const codeKey = (codeHash: string): string => `${CODE_PREFIX}${codeHash}`;
export const ID_SHAPE = /^[0-9a-f]{16}$/;
export const LABEL_SHAPE = /^[a-z0-9-]{1,30}$/i;
export const sha256 = (s: string): string => createHash('sha256').update(s).digest('hex');


export interface Application {
  name: string;
  email: string;
  about: string;
  agreement: { version: string; acceptedAt: string };
  receivedAt: string;
}

/** A code the owner approved: only its hash is the key. */
export interface StoredCode {
  label: string;
  createdAt: string;
  /** When the code stops working (ISO time). Absent means it does not expire. */
  expiresAt?: string;
  contact?: { name: string; email: string };
  agreement?: { version: string; acceptedAt: string };
}

export type ParsedApplication = { ok: true; application: Application } | { ok: false; error: 'name' | 'email' | 'about' | 'over18' | 'agreement' | 'version' };

const EMAIL = /^[^\s@<>"',;:()[\]\\]+@[^\s@<>"',;:()[\]\\]+\.[^\s@<>"',;:()[\]\\]{2,}$/;
const clean = (v: unknown, max: number): string | null => (typeof v === 'string' && v.trim().length > 0 && v.trim().length <= max ? v.trim().replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '') : null);

/** Checks the form field by field. The person must say they are 18 or older and accept this version of the agreement, as it was shown to them. */
export function parseApplication(body: { name?: unknown; email?: unknown; about?: unknown; over18?: unknown; agree?: unknown; version?: unknown }, now = new Date()): ParsedApplication {
  const name = clean(body.name, LIMITS.name);
  if (!name) return { ok: false, error: 'name' };
  const email = clean(body.email, LIMITS.email);
  if (!email || !EMAIL.test(email)) return { ok: false, error: 'email' };
  const about = clean(body.about, LIMITS.about);
  if (!about) return { ok: false, error: 'about' };
  if (body.over18 !== true) return { ok: false, error: 'over18' };
  if (body.agree !== true) return { ok: false, error: 'agreement' };
  if (body.version !== REVIEWER_AGREEMENT_VERSION) return { ok: false, error: 'version' };
  const at = now.toISOString();
  return { ok: true, application: { name, email, about, agreement: { version: REVIEWER_AGREEMENT_VERSION, acceptedAt: at }, receivedAt: at } };
}

/** The one-way daily code under which a connection's applications are counted. Kept apart from every other count. */
export function applyCode(secret: string | undefined, ip: string | null | undefined, now = new Date()): string | null {
  const key = connectionKey(ip);
  return secret && key ? createHmac('sha256', secret).update(`${capDay(now)}|reviewer-apply|${key}`).digest('hex').slice(0, 32) : null;
}

/** An application the owner has not decided is deleted this many days after it arrived. */
export const applicationDue = (a: { receivedAt?: unknown }, now = new Date()): boolean => {
  const t = typeof a.receivedAt === 'string' ? Date.parse(a.receivedAt) : NaN;
  return !Number.isFinite(t) || now.getTime() - t >= APPLY_KEEP_DAYS * 86400000;
};

/** A new random code and its hash. The code is shown once and never stored. */
export function makeCode(): { code: string; hash: string } {
  const code = randomBytes(18).toString('base64url');
  return { code, hash: sha256(code) };
}

/** The slice of a store these helpers need. */
export interface ApplyStore {
  get(key: string, opts?: { type: 'json' }): Promise<unknown>;
  setJSON(key: string, value: unknown): Promise<unknown>;
  delete(key: string): Promise<void>;
  list(opts: { prefix: string }): Promise<{ blobs: { key: string }[] }>;
}

/** The label of an approved code, or null. A code the owner revoked has no entry. Only the hash is looked up. */
export async function labelFromStore(code: string | null | undefined, store: Pick<ApplyStore, 'get'>, now = new Date()): Promise<string | null> {
  if (!code || code.length > 200) return null;
  try {
    const rec = (await store.get(codeKey(sha256(code)), { type: 'json' })) as StoredCode | null;
    if (!rec || typeof rec.label !== 'string' || !LABEL_SHAPE.test(rec.label)) return null;
    if (rec.expiresAt !== undefined && !(Date.parse(rec.expiresAt) > now.getTime())) return null; // expired, or an expiry that cannot be read: not valid
    return rec.label;
  } catch {
    return null;
  }
}

/** Deletes every application the owner has not decided within APPLY_KEEP_DAYS (the daily cleanup). An entry that cannot be read counts as due. Returns how many were deleted. */
export async function cleanupApplications(store: ApplyStore, now = new Date()): Promise<number> {
  const { blobs } = await store.list({ prefix: APPLY_PREFIX });
  return eachOnItsOwn(blobs, async (b) => {
    const a = (await store.get(b.key, { type: 'json' }).catch(() => null)) as { receivedAt?: unknown } | null;
    if (a && !applicationDue(a, now)) return 0;
    await store.delete(b.key);
    return 1;
  });
}
