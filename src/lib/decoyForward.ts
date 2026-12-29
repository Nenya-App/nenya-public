// Decoy addresses that bots probe are answered by a separate honeypot, not by the site. This passes a request
// for one of them on (netlify/edge-functions/decoys.ts). Setup and what is recorded: docs/decoys.md.

// Never add /admin (the owner's own page), /robots.txt or any page a person uses.
export const DECOY_PATHS = [
  '/wp-login.php', '/wp-admin', '/wp-admin/', '/administrator', '/administrator/',
  '/.env', '/.env.local', '/.env.production', '/.git/config', '/config.json', '/.aws/credentials', '/backup.sql',
  '/graphql', '/api/v1/admin/*', '/api/internal/*',
  '/export/users.csv', '/users.json', '/backup', '/backup/*', '/backup.zip', '/site-backup.zip',
  '/if-your-device-was-used',
];

const BODY_BYTES = 8192;
// The netlify.toml header rules don't apply to what an edge function answers.
const GUARDS = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'strict-transport-security': 'max-age=31536000; includeSubDomains; preload',
  'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
};
// What a probe carries that the honeypot looks at. Cookies are left out on purpose.
const PASSED = ['user-agent', 'accept', 'content-type', 'authorization', 'x-api-key'];

export interface ForwardOptions {
  url: string;
  secret: string;
  ip: string;
  fetchFn?: typeof fetch;
  /** How long to wait for the answer to start. A slow answer may keep arriving after that. */
  timeoutMs?: number;
}

async function firstBytes(req: Request): Promise<Uint8Array | undefined> {
  if (req.method === 'GET' || req.method === 'HEAD') return undefined;
  const reader = req.clone().body?.getReader();
  if (!reader) return undefined;
  const out = new Uint8Array(BODY_BYTES);
  let n = 0;
  while (n < BODY_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    const part = value.subarray(0, BODY_BYTES - n);
    out.set(part, n);
    n += part.length;
  }
  reader.cancel().catch(() => {});
  return out.subarray(0, n);
}

/** The honeypot's answer, or null when the visitor should get the normal page. */
export async function forwardDecoy(req: Request, o: ForwardOptions): Promise<Response | null> {
  const headers = new Headers();
  for (const h of PASSED) {
    const v = req.headers.get(h);
    if (v) headers.set(h, v);
  }
  headers.set('x-hp-proxy', o.secret);
  headers.set('x-hp-client-ip', o.ip);
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), o.timeoutMs ?? 10_000);
  try {
    const from = new URL(req.url);
    const res = await (o.fetchFn ?? fetch)(new URL(from.pathname + from.search, o.url).href, {
      method: req.method,
      headers,
      body: (await firstBytes(req)) as BodyInit | undefined,
      redirect: 'manual',
      signal: stop.signal,
    });
    if (res.status === 404 || res.status === 429 || res.status >= 500) return null;
    const out = new Headers(res.headers);
    for (const [k, v] of Object.entries(GUARDS)) out.set(k, v);
    return new Response(res.body, { status: res.status, headers: out });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
