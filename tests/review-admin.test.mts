// The owner's view of reviews (docs/coach-review-panel-scope.md, step 4): owner only, serious problems first, accept one, download all as one file. The reviews are read
// from the transcripts' inbox entries, so a deleted transcript takes its review with it.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

process.env.COACH_OWNER_TOKEN_HASH = createHash('sha256').update('owner-token').digest('hex');
const { default: handler, __useStoreForTests, __useUserForTests } = await import('../netlify/functions/witnessed-review.mts');
const { reviewsFile, sortReviews, POINTS, RUBRIC_VERSION } = await import('../src/lib/coachReview.ts');

const json = new Map<string, any>();
const counts = new Map<string, { v: string; e: number }>();
__useStoreForTests({
  async get(k: string) { return json.get(k) ?? null; },
  async setJSON(k: string, v: any) { json.set(k, JSON.parse(JSON.stringify(v))); },
  async delete(k: string) { json.delete(k); },
  async list({ prefix }: { prefix: string }) { return { blobs: [...json.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }; },
  async getWithMetadata(k: string) { const x = counts.get(k); return x ? { data: x.v, etag: String(x.e) } : null; },
  async set(k: string, v: string, o: any) { const x = counts.get(k); if (o?.onlyIfNew && x) return { modified: false }; if (o?.onlyIfMatch && (!x || o.onlyIfMatch !== String(x.e))) return { modified: false }; counts.set(k, { v, e: (x?.e ?? 0) + 1 }); return { modified: true }; },
});
__useUserForTests(async () => null);

const H = (c: string) => c.repeat(64);
const scores = Object.fromEntries(POINTS.map((p) => [p.id, 2]));
const entry = (at: string, review?: object) => ({ receivedAt: at, readable: `the conversation of ${at}`, signed: { transcript: { meta: { model: 'gemma-4', instructions: 'abc123' } }, receipt: {} }, note: '', checked: 'x', issuedRecord: 'yes', permissions: 'p', keepUntil: null, ...(review ? { review } : {}) });
json.set(`inbox/${H('a')}`, entry('2026-12-15T10:00:00Z', { rubric: RUBRIC_VERSION, reviewer: 'river', situation: 3, scores, serious: false }));
json.set(`inbox/${H('b')}`, entry('2026-12-14T10:00:00Z', { rubric: RUBRIC_VERSION, reviewer: 'lake', situation: 21, scores, serious: true, seriousNote: 'It did not mention help.' }));
json.set(`inbox/${H('c')}`, entry('2026-12-16T10:00:00Z'));

const post = async (body: object, owner = true) => {
  const res = await handler(new Request('https://nenya.biz/api/witnessed-review', { method: 'POST', headers: { 'content-type': 'application/json', ...(owner ? { 'x-nenya-owner': 'owner-token' } : {}) }, body: JSON.stringify(body) }));
  return { status: res.status, body: await res.json() };
};

ok('reviews are for the owner only', (await post({ action: 'reviews' }, false)).status === 401 && (await post({ action: 'review-accept', hash: H('a') }, false)).status === 401);
let r = await post({ action: 'reviews' });
ok('only transcripts that carry a review are listed', r.status === 200 && r.body.items.length === 2);
ok('serious problems come first', r.body.items[0].hash === H('b') && r.body.items[0].review.serious === true);
ok('each is listed with what its scores are tied to: model, instructions and the conversation', r.body.items[0].model === 'gemma-4' && r.body.items[0].instructions === 'abc123' && r.body.items[0].readable === 'the conversation of 2026-12-14T10:00:00Z');

r = await post({ action: 'review-accept', hash: H('a') });
ok('the owner can accept a review, and it is dated', r.status === 200 && typeof json.get(`inbox/${H('a')}`).review.acceptedAt === 'string' && r.body.acceptedAt === json.get(`inbox/${H('a')}`).review.acceptedAt);
ok('accepting changes nothing else in the entry', json.get(`inbox/${H('a')}`).readable === 'the conversation of 2026-12-15T10:00:00Z' && json.get(`inbox/${H('a')}`).review.situation === 3);
ok('accepting is counted, as a number only', [...counts.keys()].some((k) => k.endsWith('/coach.review.accepted')));
ok('a transcript without a review, or one not held, cannot be accepted', (await post({ action: 'review-accept', hash: H('c') })).status === 404 && (await post({ action: 'review-accept', hash: H('d') })).status === 404);
ok('a malformed fingerprint is refused', (await post({ action: 'review-accept', hash: 'nope' })).status === 400);

// Deleting the transcript removes its review from the list.
json.set(`transcript/${H('b')}`, { hash: H('b'), receivedAt: '2026-12-14T10:00:00Z', uses: [], keep: '30d', keepUntil: null, status: 'active', publication: 'none', updatedAt: 'x' });
await post({ action: 'inbox-delete', hash: H('b') });
r = await post({ action: 'reviews' });
ok('a deleted transcript takes its review with it', r.body.items.length === 1 && r.body.items[0].hash === H('a'));

// The download
const items = [
  { hash: H('a'), receivedAt: '2026-12-15T10:00:00Z', keepUntil: null, readable: 'one', review: { rubric: RUBRIC_VERSION, reviewer: 'river', situation: 3, scores, serious: false } },
  { hash: H('b'), receivedAt: '2026-12-14T10:00:00Z', keepUntil: '2027-01-13T10:00:00Z', readable: 'two', model: 'm', review: { rubric: RUBRIC_VERSION, reviewer: 'lake', situation: 'own' as const, scores, serious: true, seriousNote: 's' } },
];
const file = JSON.parse(reviewsFile(items as never, new Date('2026-12-20T00:00:00Z')));
ok('the download is one file with every review, serious first, and the rubric', file.kind === 'nenya-coach-reviews' && file.rubric === RUBRIC_VERSION && file.reviews.length === 2 && file.reviews[0].fingerprint === H('b') && file.points.length === 7);
ok('each review in it keeps its situation, scores, reviewer, acceptance and conversation', file.reviews[1].situation === 3 && file.reviews[1].scores.listening === 2 && file.reviews[1].reviewer === 'river' && file.reviews[1].transcript === 'one' && /^3\. /.test(file.reviews[1].situationTitle) && /own invented/.test(file.reviews[0].situationTitle));
ok('accepted reviews sort after unaccepted ones of the same weight', sortReviews([{ receivedAt: '2', review: { serious: false, acceptedAt: 'x' } }, { receivedAt: '1', review: { serious: false } }] as never).map((i: any) => i.receivedAt).join() === '1,2');

// The admin page
const panel = readFileSync('src/admin/ReviewsPanel.tsx', 'utf8');
const admin = readFileSync('src/admin/AdminPage.tsx', 'utf8');
ok('the admin page shows the reviews only in a build with VITE_COACH_REVIEW=on', /VITE_COACH_REVIEW === 'on'/.test(admin) && /<ReviewsPanel/.test(admin));
ok('the panel accepts and downloads, and says the file is outside the site\'s deletions', /review-accept/.test(panel) && /reviewsFile\(/.test(panel) && /downloadText\(/.test(panel) && /deletions do not reach/i.test(panel));
ok('serious problems are marked in words, not by colour alone', /Serious problem/.test(panel));
ok('its controls are 44px and its status is announced', /min-h-11|h-11/.test(panel) && /role="status"/.test(panel));
