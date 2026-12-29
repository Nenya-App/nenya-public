// With the writing helper on, nobody can send in a conversation, a review or a summary request; "Something went wrong" asks no age and sends no words, and only adds one to a count.
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { eventKey } from '../src/lib/counters.ts';
import { capDay } from '../src/lib/dailyCap.ts';
import { ok } from './helpers.mts';

process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_ENABLED = 'true';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_MODEL = 'deepseek-v3.2';
process.env.COACH_REVIEW = 'on';
let netCalls = 0;
(globalThis as any).fetch = async () => { netCalls++; return new Response('{}', { status: 200 }); };
const data = new Map<string, { v: string; e: number }>(); let etag = 0;
const fakeStore = {
  async getWithMetadata(k: string) { const d = data.get(k); return d ? { data: d.v, etag: String(d.e) } : null; },
  async get(k: string) { return data.get(k)?.v ?? null; },
  async set(k: string, v: string, o: any) { const d = data.get(k); if (o?.onlyIfNew && d) return { modified: false }; if (o?.onlyIfMatch && (!d || String(d.e) !== o.onlyIfMatch)) return { modified: false }; data.set(k, { v, e: ++etag }); return { modified: true, etag: String(etag) }; },
  async delete(k: string) { data.delete(k); },
  async list() { return { blobs: [...data.keys()].map((key) => ({ key })) }; },
};
const mistake = await import('../netlify/functions/mistake.mts');
mistake.__useStoreForTests(fakeStore);
const report = (await import('../netlify/functions/report.mts')).default;
const submit = await import('../netlify/functions/submit.mts');
const coach = (await import('../netlify/functions/coach.mts')).default;
const req = (path: string, body: unknown, method = 'POST') => new Request('https://nenya.biz' + path, { method, headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: method === 'GET' ? undefined : JSON.stringify(body) });

// Helper off: these routes are not refused for the shape.
const before = await report(req('/api/report', { x: 1 }));
ok('with the helper off, the report route is not refused for the shape', ((await before.json()) as any).error !== 'shape');

process.env.COACH_SHAPE = 'helper';
const r1 = await report(req('/api/report', { transcript: {}, receipt: {} }));
ok('with the helper on, sending a conversation to us is refused', r1.status === 503 && ((await r1.json()) as any).error === 'shape');
const r2 = await submit.default(req('/api/submit', { type: 'error-report', report: 'x', adult: true }));
ok('with the helper on, a report about a notice (which asks "are you 18") is refused too', r2.status === 503 && ((await r2.json()) as any).error === 'shape');
netCalls = 0;
const r3 = await coach(req('/api/coach?reviewer=1', {}), { ip: '203.0.113.7' });
ok('with the helper on, the review panel check is refused', r3.status === 503 && ((await r3.json()) as any).error === 'shape');
const r4 = await coach(req('/api/coach', { action: 'summary', session: { color1: '#7a9b9e', color2: '#DAC682' }, messages: [{ role: 'user', content: 'hi' }] }), { ip: '203.0.113.7' });
ok('with the helper on, a summary request is refused and nothing is sent to a model', r4.status === 400 && ((await r4.json()) as any).error === 'shape' && netCalls === 0);

// The report button: a short list of reasons, no age, no words; one count and nothing else.
const post = (b: unknown) => mistake.default(req('/api/mistake', b));
const n = (k: string) => Number(data.get(eventKey(capDay(), `coach.mistake.${k}`))?.v ?? 0);
for (const k of mistake.HELPER_REASONS) ok(`reason "${k}" adds one to its count`, (await post({ kind: k })).status === 200 && n(k) === 1);
ok('a reason with words attached keeps the count and none of the words', (await post({ kind: 'helper-other', text: 'my private words' })).status === 200 && n('helper-other') === 2 && ![...data.values()].some((x) => /private/.test(x.v)));
ok('only names and numbers are stored', [...data.keys()].every((k) => /^m\/\d{4}-\d{2}-\d{2}\/coach\.mistake\.[a-z-]+$/.test(k)));

const page = readFileSync('src/coach/WritingHelper.tsx', 'utf8');
const rep = readFileSync('src/coach/HelperReport.tsx', 'utf8');
ok('the report button is worded "Something went wrong" and lists reasons', /Something went wrong/.test(rep) && (rep.match(/HELPER_REASON_LABELS/g) ?? []).length >= 1 && /<HelperReport/.test(page));
ok('it has no text box and never asks an age', !/textarea|<input|type="text"/i.test(rep) && !/\bage\b|18|birth/i.test(rep));
ok('what it sends is the reason and nothing else', /JSON\.stringify\(\{ kind \}\)/.test(rep) && /\/api\/mistake/.test(rep));
ok('the helper page has no way to send words to us (no transcript, no report with a message)', !/api\/report|api\/submit|SendConsent|useSendFlow|FlagNotice/.test(page));
