// For the tests of the scheduled deletion jobs: a store in memory standing in for Netlify Blobs, and a way to run a job's handler while
// keeping what it logs. As with Blobs, reading a value that is not JSON as JSON throws.
export function jobStore() {
  const m = new Map<string, string>();
  return {
    m,
    /** Puts a value as it would be stored: a string as it is, anything else as JSON. */
    put(key: string, value: unknown = '1') {
      m.set(key, typeof value === 'string' ? value : JSON.stringify(value));
    },
    has: (key: string) => m.has(key),
    async get(key: string, o?: { type?: string }) {
      const v = m.get(key);
      return v === undefined ? null : o?.type === 'json' ? JSON.parse(v) : v;
    },
    async getWithMetadata(key: string) {
      const v = m.get(key);
      return v === undefined ? null : { data: v, etag: v };
    },
    async set(key: string, value: string) {
      m.set(key, value);
      return { modified: true };
    },
    async setJSON(key: string, value: unknown) {
      m.set(key, JSON.stringify(value));
      return { modified: true };
    },
    async delete(key: string) {
      m.delete(key);
    },
    async list({ prefix }: { prefix: string }) {
      return { blobs: [...m.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) };
    },
  };
}

/** Runs a handler and returns its response (or what it threw) with every line it wrote to the console. */
export async function runJob(handler: () => Promise<Response>): Promise<{ status: number; body: string; lines: string[]; threw: unknown }> {
  const lines: string[] = [];
  const names = ['log', 'info', 'warn', 'error', 'debug'] as const;
  const real = names.map((n) => console[n]);
  for (const n of names) console[n] = (...a: unknown[]) => void lines.push(a.map(String).join(' '));
  let status = 0;
  let body = '';
  let threw: unknown;
  try {
    const res = await handler();
    status = res.status;
    body = await res.text();
  } catch (e) {
    threw = e;
  } finally {
    names.forEach((n, i) => (console[n] = real[i]));
  }
  return { status, body, lines, threw };
}
