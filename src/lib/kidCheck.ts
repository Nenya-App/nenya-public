// The server's side of the k-ID adult check (docs/age-check.md, k-ID's "Your backend" guide).
//
// The page's check runs in the visitor's browser, so nothing the page says is believed. When the check has a result the page sends us a
// one-time claim token; we exchange it with k-ID using the secret key (which never leaves the server), read the session k-ID holds, and only
// then make the coach's pass. While k-ID is still waiting on the visitor (the emailed link), we hand back a signed ticket that holds the
// request number, and ask k-ID again each time the page presents it.
import { COACH_MIN_AGE, ageNow, makePass, makeTicket, readValue } from './agePass.ts';

/** The only k-ID addresses the server will call, whatever the environment says. */
export const KID_API_HOSTS = ['kai-api.k-id.com', 'kai-api.test.k-id.com'];

export type KidConfig = { secretKey: string; apiUrl: string; passSecret: string };
export type CheckResult =
  | { status: 'pass'; pass: string }
  | { status: 'pending'; ticket: string }
  | { status: 'fail'; reason: string }
  | { status: 'error'; reason: string };

/** The settings from the environment, or null if anything is missing or points somewhere we do not call. */
export function kidConfig(env: Record<string, string | undefined>): KidConfig | null {
  const secretKey = (env.KID_SECRET_KEY ?? '').trim();
  const passSecret = (env.AGE_PASS_SECRET ?? '').trim();
  const apiUrl = (env.KID_API_URL ?? '').trim().replace(/\/+$/, '');
  if (!secretKey || passSecret.length < 16) return null;
  try {
    const u = new URL(apiUrl);
    if (u.protocol !== 'https:' || !KID_API_HOSTS.includes(u.hostname) || !u.pathname.startsWith('/api/')) return null;
  } catch {
    return null;
  }
  // A live secret key goes only with the live address, a test key only with the test one; k-ID refuses a mix, and so do we.
  const live = secretKey.startsWith('kgs_live_');
  const test = secretKey.startsWith('kgs_test_');
  const liveHost = new URL(apiUrl).hostname === 'kai-api.k-id.com';
  if (!(live && liveHost) && !(test && !liveHost)) return null;
  return { secretKey, apiUrl, passSecret };
}

type Fetch = typeof fetch;

async function kidJson(f: Fetch, cfg: KidConfig, path: string, init?: { body?: unknown }): Promise<{ ok: boolean; status: number; body: any }> {
  const res = await f(`${cfg.apiUrl}${path}`, {
    method: init ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${cfg.secretKey}`, ...(init ? { 'Content-Type': 'application/json' } : {}) },
    ...(init ? { body: JSON.stringify(init.body) } : {}),
    signal: AbortSignal.timeout(10_000),
  });
  let body: any = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  return { ok: res.ok, status: res.status, body };
}

/** Does k-ID's session show an adult? Needs a checked age (ageVerification) that is at least Nenya's own floor now. */
export async function sessionIsAdult(f: Fetch, cfg: KidConfig, sessionId: string, now = Date.now()): Promise<boolean> {
  const r = await kidJson(f, cfg, `/session/get?sessionId=${encodeURIComponent(sessionId)}`);
  if (!r.ok || !r.body) return false;
  const age = ageNow(r.body.ageVerification, now);
  return age !== null && age >= COACH_MIN_AGE;
}

const looksLikeId = (s: unknown): s is string => typeof s === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(s);

async function decide(f: Fetch, cfg: KidConfig, status: unknown, sessionId: unknown, challengeId: unknown, now: number): Promise<CheckResult> {
  if (status === 'PASS' && looksLikeId(sessionId)) {
    return (await sessionIsAdult(f, cfg, sessionId, now)) ? { status: 'pass', pass: makePass(cfg.passSecret, now) } : { status: 'fail', reason: 'not-adult' };
  }
  if ((status === 'PENDING' || status === 'IN_PROGRESS') && looksLikeId(challengeId)) return { status: 'pending', ticket: makeTicket(cfg.passSecret, challengeId, now) };
  if (status === 'FAIL') return { status: 'fail', reason: 'failed' };
  return { status: 'error', reason: 'unexpected' };
}

/** The page's claim token: exchanged with k-ID for what the check came to. */
export async function claimCheck(f: Fetch, cfg: KidConfig, claimToken: unknown, now = Date.now()): Promise<CheckResult> {
  if (typeof claimToken !== 'string' || claimToken.length < 8 || claimToken.length > 1024) return { status: 'error', reason: 'bad-token' };
  try {
    const r = await kidJson(f, cfg, '/client/claim', { body: { claimToken } });
    if (!r.ok || !r.body) return { status: 'error', reason: typeof r.body?.error === 'string' ? String(r.body.error).slice(0, 40) : 'claim' };
    return await decide(f, cfg, r.body.status, r.body.sessionId, r.body.challengeId, now);
  } catch {
    return { status: 'error', reason: 'unreachable' };
  }
}

/** Our own ticket, presented again: ask k-ID where the waiting request stands now. */
export async function ticketCheck(f: Fetch, cfg: KidConfig, ticket: unknown, now = Date.now()): Promise<CheckResult> {
  const t = readValue(typeof ticket === 'string' ? ticket : null, 'ticket', cfg.passSecret, now);
  if (!t?.cid) return { status: 'error', reason: 'bad-ticket' };
  try {
    const r = await kidJson(f, cfg, `/challenge/get-status?challengeId=${encodeURIComponent(t.cid)}`);
    if (!r.ok || !r.body) return { status: 'error', reason: 'status' };
    const d = await decide(f, cfg, r.body.status, r.body.sessionId, t.cid, now);
    // Still waiting: keep the same request number but renew the ticket's clock only if it is the same one; no extension here, the page starts over after the ticket runs out.
    return d.status === 'pending' ? { status: 'pending', ticket: String(ticket) } : d;
  } catch {
    return { status: 'error', reason: 'unreachable' };
  }
}
