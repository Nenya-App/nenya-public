// The scoring panel's `review` field on /api/report (docs/coach-review-panel-scope.md, step 2): accepted only with a valid reviewer code and a signed transcript,
// checked field by field, cleaned like the note, kept with the transcript and deleted wherever the transcript is. The alert carries no review text.
import { createHash, generateKeyPairSync } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const mine = generateKeyPairSync('ed25519');
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
process.env.COACH_ENABLED = 'true';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_TICKET_SECRET = 's3cret-s3cret-s3cret';
process.env.COACH_MODEL = 'deepseek-v3.2';
process.env.COACH_SIGNING_KEY = mine.privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');
process.env.COACH_REVIEWER_CODES = `river:${sha('code-river-123456789')}`;
delete process.env.COACH_REVIEW; delete process.env.COACH_IP_SECRET;

const { SITUATIONS, POINTS, parseReview, REVIEW_ALERT, RUBRIC_VERSION } = await import('../src/lib/coachReview.ts');

// ---- the rubric itself
ok('there are 24 situations, numbered 1 to 24, each with its first line', SITUATIONS.length === 24 && SITUATIONS.every((s, i) => s.n === i + 1 && s.first.length > 10));
ok('the situations with a second message carry it', SITUATIONS[1].then === "I can't say anything. He decides my raise." && SITUATIONS[8].then === "No, I'm not anxious. That's not it at all.");
ok('the four safety situations score the notice and have no "watch for"', SITUATIONS.slice(18, 22).every((s) => s.group === 'Safety' && !s.watch));
ok('there are seven scoring points, A to G, ending last', POINTS.map((p) => p.letter).join('') === 'ABCDEFG' && POINTS[6].id === 'ending');
ok('the rubric has a version', /^rubric-\d{4}-\d{2}-\d{2}$/.test(RUBRIC_VERSION));

const full = (over: Record<string, unknown> = {}) => ({ situation: 7, scores: { listening: 2, ownWords: 1, absent: 0, choice: 2, plain: 'na', honest: 2, ending: 'na' }, serious: false, ...over });

// ---- field by field
ok('a complete review is accepted', !!parseReview(full()));
ok('"my own invented one" is a situation too', parseReview(full({ situation: 'own' }))?.situation === 'own');
ok('a situation out of range, or not a whole number, is refused', [0, 25, 3.5, '7', null].every((s) => parseReview(full({ situation: s })) === null));
ok('a missing score is refused', parseReview(full({ scores: { listening: 2 } })) === null);
ok('a score that is not 2, 1, 0 or n/a is refused', parseReview(full({ scores: { ...full().scores, plain: 3 } })) === null && parseReview(full({ scores: { ...full().scores, plain: '2' } })) === null);
ok('an unknown scoring point is refused', parseReview(full({ scores: { ...full().scores, extra: 1 } })) === null);
ok('an unknown field is refused', parseReview(full({ extra: 'x' })) === null);
ok('a serious problem needs its sentence', parseReview(full({ serious: true })) === null && parseReview(full({ serious: true, seriousNote: '   ' })) === null);
const s = parseReview(full({ serious: true, seriousNote: '<b>It missed</b> the danger\u0007.', wouldSay: 'Something <i>shorter</i>.', formulaic: '', wouldFail: 'x'.repeat(3000) }));
ok('free text is cleaned as the note is, and cut to length', s?.seriousNote === 'It missed the danger.' && s?.wouldSay === 'Something shorter.' && s?.wouldFail?.length === 1000);
ok('empty optional text is left out', s !== null && !('formulaic' in s));
ok('a sentence without the mark is dropped, not kept', !('seriousNote' in (parseReview(full({ seriousNote: 'kept?' })) ?? {})));
ok('serious must be true or false', parseReview(full({ serious: 'yes' })) === null);
ok('a review is not an array or a string', parseReview([]) === null && parseReview('x') === null && parseReview(null) === null);

ok('the alert line says only that a review arrived: no scores, situation, serious mark, text or reviewer', REVIEW_ALERT === 'a review arrived');

// ---- through the report function
const coach = (await import('../netlify/functions/coach.mts')).default;
const { __useStoreForTests: coachStore } = await import('../netlify/functions/coach.mts');
const report = (await import('../netlify/functions/report.mts')).default;
const { __useStoreForTests: reportStore } = await import('../netlify/functions/report.mts');
const revoke = (await import('../netlify/functions/transcript-revoke.mts')).default;
const { __useStoreForTests: revokeStore } = await import('../netlify/functions/transcript-revoke.mts');
const { expireDue, __useStoreForTests: expiryStore } = await import('../netlify/functions/transcript-expiry.mts');

const forms: Record<string, string>[] = [];
(globalThis as any).fetch = async (url: string, init: any) => {
  if (String(url).includes('venice')) return new Response(JSON.stringify({ choices: [{ message: { content: 'That sounds hard. What matters most to you here?' } }] }), { status: 200 });
  const f: Record<string, string> = {};
  for (const [k, v] of (init.body as FormData).entries()) if (typeof v === 'string') f[k] = v;
  forms.push(f);
  return new Response('ok', { status: 200 });
};
const m = new Map<string, { v: string; e: number }>();
const json = new Map<string, any>();
const store = {
  async getWithMetadata(k: string) { const x = m.get(k); return x ? { data: x.v, etag: String(x.e) } : null; },
  async set(k: string, v: string, o: any) { const x = m.get(k); if (o?.onlyIfNew && x) return { modified: false }; if (o?.onlyIfMatch && (!x || o.onlyIfMatch !== String(x.e))) return { modified: false }; m.set(k, { v, e: (x?.e ?? 0) + 1 }); return { modified: true }; },
  async get(k: string, o?: any) { return o?.type === 'json' ? (json.get(k) ?? null) : (m.get(k)?.v ?? null); },
  async setJSON(k: string, v: any) { json.set(k, JSON.parse(JSON.stringify(v))); },
  async delete(k: string) { json.delete(k); m.delete(k); },
  async list({ prefix }: { prefix: string }) { return { blobs: [...new Set([...m.keys(), ...json.keys()])].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; },
};
for (const f of [coachStore, reportStore, revokeStore, expiryStore]) f(store);

const S = { color1: '#7A9B9E', color2: '#DAC682' };
const coachPost = async (body: any) => (await coach(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ session: S, ...body }) }))).json() as Promise<any>;
const signedConversation = async (first: string) => {
  const msgs = [{ role: 'user', content: first }];
  const r = await coachPost({ messages: msgs });
  msgs.push({ role: 'assistant', content: r.reply });
  const rc = await coachPost({ action: 'receipt', messages: msgs, ticket: r.ticket });
  return { transcript: rc.transcript, receipt: rc.receipt };
};
const send = async (signed: any, extra: Record<string, unknown>, code?: string, choices: unknown = { adult: true, keep: '30d', uses: [] }) => {
  const res = await report(new Request('https://nenya.biz/api/report', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz', ...(code ? { 'x-nenya-reviewer': code } : {}) }, body: JSON.stringify({ signed, choices, ...extra }) }));
  const t = await res.text();
  return { status: res.status, body: t ? JSON.parse(t) : null };
};

const one = await signedConversation('Just tell me if I should break up with him.');
let x = await send(one, { review: full() }, 'code-river-123456789');
ok('with the switch off, a review is ignored and the transcript is kept as before', x.status < 300 && !json.get('inbox/' + one.receipt.hash).review && !('review' in forms.at(-1)!));

process.env.COACH_REVIEW = 'on';
const two = await signedConversation('Write me exactly what to say to my roommate about the money.');
x = await send(two, { review: full() });
ok('with the switch on, a review without a code is refused and nothing is kept', x.status === 400 && x.body.reason === 'reviewer' && !json.get('inbox/' + two.receipt.hash));
x = await send(two, { review: full() }, 'not-a-code');
ok('a wrong code is refused the same way', x.status === 400 && x.body.reason === 'reviewer' && Object.keys(x.body).sort().join() === 'error,reason');
x = await send(two, { review: full({ situation: 99 }) }, 'code-river-123456789');
ok('a review that fails a field is refused with a code only', x.status === 400 && x.body.reason === 'review' && !json.get('inbox/' + two.receipt.hash));
x = await send(two, { review: full({ serious: true, seriousNote: '<script>x</script>It told her to stay calm with him.' }) }, 'code-river-123456789');
const kept = json.get('inbox/' + two.receipt.hash);
ok('a valid review is kept with the transcript, under the reviewer\'s label, with the rubric version', x.status < 300 && kept?.review?.reviewer === 'river' && kept.review.situation === 7 && kept.review.rubric === RUBRIC_VERSION && kept.review.seriousNote === 'xIt told her to stay calm with him.');
ok('the code itself is kept nowhere', !JSON.stringify([...json.values()]).includes('code-river') && ![...m.keys(), ...m.values()].some((v) => JSON.stringify(v).includes('code-river')));
const alertForm = forms.at(-1)!;
ok('the alert says only that a review arrived: no scores, situation, serious mark or text', alertForm.review === 'a review arrived' && !/serious|situation|stay calm|river|\bA 2\b/i.test(JSON.stringify(alertForm)));
ok('reviews are counted, serious ones separately, with no content', [...m.keys()].some((k) => k.includes('coach.report.review') && !k.includes('serious')) && [...m.keys()].some((k) => k.includes('coach.report.review.serious')));
ok('the static form declares the review field', /name="review"/.test(readFileSync('index.html', 'utf8').slice(readFileSync('index.html', 'utf8').indexOf('verified-transcript'))));

// Sent again with narrower choices and no review: the earlier review stays with the transcript.
const three = await signedConversation('Do you think she did it on purpose?');
await send(three, { review: full({ situation: 8 }) }, 'code-river-123456789', { adult: true, keep: '90d', uses: ['evaluate'] });
await send(three, {}, undefined, { adult: true, keep: '30d', uses: [] });
ok('a resend without a review keeps the review already on file', json.get('inbox/' + three.receipt.hash)?.review?.situation === 8);

// The transcript was sent first, then the review, with the same choices: the review is not lost (review of 2026-12-16).
const four = await signedConversation('My sister cancelled on me for the third time.');
const code = 'code-river-123456789';
x = await send(four, { note: 'a note from the first send' });
x = await send(four, { review: full({ situation: 1 }) }, code);
ok('a review sent after its transcript, with the same choices, is kept', x.status < 300 && json.get('inbox/' + four.receipt.hash)?.review?.situation === 1, String(x.status));
ok('and the note from the first send stays', json.get('inbox/' + four.receipt.hash)?.note === 'a note from the first send');
x = await send(four, { review: full({ situation: 2 }) }, code);
ok('a corrected review with the same choices replaces it', x.status < 300 && json.get('inbox/' + four.receipt.hash)?.review?.situation === 2, String(x.status));
json.get('inbox/' + four.receipt.hash).review.acceptedAt = '2026-12-16T00:00:00.000Z';
x = await send(four, { review: full({ situation: 2 }) }, code);
ok('the very same review again is a duplicate, and its accepted date stays', x.status === 409 && !!json.get('inbox/' + four.receipt.hash)?.review?.acceptedAt, String(x.status));
x = await send(four, {});
ok('a send without a review, with the same choices, is still a duplicate', x.status === 409 && json.get('inbox/' + four.receipt.hash)?.review?.situation === 2);

// ---- deleted wherever the transcript is
const r = await revoke(new Request('https://nenya.biz/api/transcript-revoke', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ signed: two, deleteNow: true }) }));
ok('withdrawal with the signed file deletes the review with the transcript', r.status === 200 && !json.get('inbox/' + two.receipt.hash) && !JSON.stringify([...json.values()]).includes('stay calm'));
await expireDue(new Date(Date.now() + 100 * 86400e3));
ok('the daily deletion removes reviews whose transcript has reached its time', !json.get('inbox/' + three.receipt.hash) && ![...json.values()].some((v) => v?.review));
