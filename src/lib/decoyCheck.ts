// The decoys (docs/decoys.md) hand out fake owner tokens, reviewer codes and voice codes. When a wrong one is typed at a real
// check, this asks the honeypot whether it was one of its fakes and, if so, adds one to a plain daily total.
// Only the value's hash is sent, so a mistyped real token never leaves the site as written. It never changes
// what the visitor is answered and never throws.
import { createHash } from 'node:crypto';

const TOKEN_SHAPE = /^[A-Za-z0-9]{40}$/;
// A voice code as normalizeCode writes it (src/lib/voiceBalance.ts).
const VOICE_SHAPE = /^NVA(-[0-9A-HJKMNP-TV-Z]{5}){4}$/;
const EVENTS = { nenya_owner: 'decoy.code-tried.owner', nenya_reviewer: 'decoy.code-tried.reviewer', nenya_voice: 'decoy.code-tried.voice' } as const;

export async function noticeDecoyCode(
  kind: keyof typeof EVENTS,
  given: string | null | undefined,
  count: (event: string) => unknown,
  o: { env?: Record<string, string | undefined>; fetchFn?: typeof fetch; timeoutMs?: number } = {},
): Promise<void> {
  const env = o.env ?? process.env;
  if (!env.DECOY_URL || !env.DECOY_SECRET || !given || !(kind === 'nenya_voice' ? VOICE_SHAPE : TOKEN_SHAPE).test(given)) return;
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), o.timeoutMs ?? 1500);
  try {
    const res = await (o.fetchFn ?? fetch)(new URL('/internal/tripwire-check', env.DECOY_URL).href, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-hp-proxy': env.DECOY_SECRET },
      body: JSON.stringify({ kind, code_hash: createHash('sha256').update(`tripwire|${kind}|${given}`).digest('hex') }),
      signal: stop.signal,
    });
    if (res.ok && ((await res.json()) as { tripwire?: unknown }).tripwire === true) await count(EVENTS[kind]);
  } catch {
    /* unknown, not fatal */
  } finally {
    clearTimeout(timer);
  }
}
