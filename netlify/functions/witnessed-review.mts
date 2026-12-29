// The owner's side of the "witnessed conversations" page: the by-hand review every public copy must pass. Owner only (the same gate as the numbers).
//   {action:'list'}                       the waiting conversations, each with an automatic anonymized DRAFT to start from
//   {action:'approve', hash, items}       the reviewer's final text; refused if it is the wrong shape or the scrubber would still replace something
//   {action:'reject', hash}               do not show it (its waiting copy is deleted; the person's other choices stand)
//   {action:'inbox'}                      the transcripts people sent us (read here, never by email), with their choices and notes
//   {action:'inbox-delete', hash}         delete one now: every copy we hold, leaving only a marker
//   {action:'run-deletions'}              run the nightly deletion job now
//   {action:'reviews'}                    reviewers' scores sent with transcripts (docs/coach-review-panel-scope.md), serious problems first
//   {action:'review-accept', hash}        accept one review (dated)
// Approving writes the reviewed copy to the store the public page reads, and deletes the signed original from the waiting store (it is no longer needed).
import { getStore } from '@netlify/blobs';
import { getUser } from '@netlify/identity';
import { noticeDecoyCode } from '../../src/lib/decoyCheck.ts';
import type { CounterStore } from '../../src/lib/dailyCap.ts';
import { ownerAllowed } from '../../src/lib/ownerGate.ts';
import { storeNameFrom } from '../../src/lib/originHosts.ts';
import { anonymize, reviewProblem, stopLevelFlagged, type PublicItem } from '../../src/lib/publicCopy.ts';
import { deleteEverything, expireDue } from './transcript-expiry.mts';
import { HASH, inboxKey, pendingKey, publicKey, publicUntilFor, recordKey, dueForDeletion, type InboxEntry, type TranscriptRecord } from '../../src/lib/transcriptPolicy.ts';
import type { Receipt, SignedTranscript } from '../../src/lib/transcript.ts';
import { sortReviews, type ReviewItem } from '../../src/lib/coachReview.ts';
import { addCount } from '../../src/lib/counters.ts';

const ROUTE = '/api/witnessed-review';
let storeOverride: ReturnType<typeof getStore> | null = null;
export const __useStoreForTests = (s: unknown): void => { storeOverride = s as ReturnType<typeof getStore> | null; };
let userOverride: (() => Promise<{ roles?: unknown } | null>) | null = null;
export const __useUserForTests = (f: (() => Promise<{ roles?: unknown } | null>) | null): void => { userOverride = f; };
const store = () => storeOverride ?? getStore(storeNameFrom(process.env.COACH_STORE_NAME));
const json = (status: number, body: unknown): Response => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export default async (req: Request): Promise<Response> => {
  if (new URL(req.url).pathname !== ROUTE) return json(404, { error: 'not found' });
  if (req.method !== 'POST') return json(405, { error: 'method' });
  const fake = (t: string) => noticeDecoyCode('nenya_owner', t, (e) => addCount(store() as unknown as CounterStore, e));
  if (!(await ownerAllowed(req, (userOverride ?? getUser) as () => Promise<{ roles?: unknown } | null>, fake))) return json(401, { error: 'no' });
  let body: { action?: unknown; hash?: unknown; items?: unknown };
  try { body = await req.json(); } catch { return json(400, { error: 'json' }); }
  const s = store();
  const now = new Date();
  try {
    if (body.action === 'list') {
      const { blobs } = await s.list({ prefix: 'witnessed/' });
      const out = [];
      for (const { key } of blobs) {
        const hash = key.slice('witnessed/'.length);
        const rec = (await s.get(recordKey(hash), { type: 'json' })) as TranscriptRecord | null;
        const pending = (await s.get(key, { type: 'json' })) as { transcript: SignedTranscript; receipt: Receipt; portions: 'all' | number[] } | null;
        if (!rec || rec.status !== 'active' || rec.publication !== 'pending-review' || !pending) continue;
        if (stopLevelFlagged(pending.transcript)) continue; // cannot happen through /api/report, but is never shown if it somehow did
        out.push({ hash, receivedAt: rec.receivedAt, draft: anonymize(pending.transcript, pending.portions) });
      }
      return json(200, { pending: out });
    }
    // Run the nightly deletion job now (owner only): the same code as the scheduled job.
    if (body.action === 'run-deletions') return json(200, await expireDue(now));
    // The transcripts people sent us, read here. They hold the conversation, so they are only ever shown to the owner.
    if (body.action === 'inbox') {
      const { blobs } = await s.list({ prefix: 'inbox/' });
      const items = [];
      for (const { key } of blobs) {
        const e = (await s.get(key, { type: 'json' })) as InboxEntry | null;
        if (e) items.push({ hash: key.slice('inbox/'.length), ...e });
      }
      items.sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : -1));
      return json(200, { items });
    }
    // Reviewers' scores, read from the inbox entries they arrived in: a transcript deleted by any route has taken its review with it.
    if (body.action === 'reviews') {
      const { blobs } = await s.list({ prefix: 'inbox/' });
      const items: ReviewItem[] = [];
      for (const { key } of blobs) {
        const e = (await s.get(key, { type: 'json' })) as InboxEntry | null;
        if (!e?.review) continue;
        const meta = (e.signed?.transcript as { meta?: { model?: unknown; instructions?: unknown } } | undefined)?.meta;
        items.push({ hash: key.slice('inbox/'.length), receivedAt: e.receivedAt, keepUntil: e.keepUntil, review: e.review, ...(typeof meta?.model === 'string' ? { model: meta.model } : {}), ...(typeof meta?.instructions === 'string' ? { instructions: meta.instructions } : {}), readable: e.readable });
      }
      return json(200, { items: sortReviews(items) });
    }
    // Deletions that did not go through (the store could not be reached): due, and not yet a marker. The owner can delete them here.
    if (body.action === 'deletions') {
      const { blobs } = await s.list({ prefix: 'transcript/' });
      const waiting = [];
      for (const { key } of blobs) {
        const r = (await s.get(key, { type: 'json' })) as TranscriptRecord | null;
        if (r && dueForDeletion(r, now)) waiting.push({ hash: r.hash, receivedAt: r.receivedAt, status: r.status, keepUntil: r.keepUntil, todo: ['delete the copies we hold (the automatic deletion did not go through)'] });
      }
      return json(200, { waiting });
    }
    const hash = typeof body.hash === 'string' ? body.hash : '';
    if (!HASH.test(hash)) return json(400, { error: 'hash' });
    if (body.action === 'mark-deleted' || body.action === 'inbox-delete') {
      const r = (await s.get(recordKey(hash), { type: 'json' })) as TranscriptRecord | null;
      if (!r || r.status === 'deleted') return json(404, { error: 'not found' });
      // "mark-deleted" is for entries that are due; "inbox-delete" is the owner deleting one early, which is always allowed.
      if (body.action === 'mark-deleted' && !dueForDeletion(r, now)) return json(404, { error: 'not due' });
      return (await deleteEverything(s, r, now)) ? json(200, { status: 'deleted' }) : json(503, { error: 'store' });
    }
    if (body.action === 'review-accept') {
      const e = (await s.get(inboxKey(hash), { type: 'json' })) as InboxEntry | null;
      if (!e?.review) return json(404, { error: 'not found' });
      const acceptedAt = now.toISOString();
      await s.setJSON(inboxKey(hash), { ...e, review: { ...e.review, acceptedAt } });
      try { await addCount(s as unknown as Parameters<typeof addCount>[0], 'coach.review.accepted'); } catch { /* counts are a convenience */ }
      return json(200, { acceptedAt });
    }
    const rec = (await s.get(recordKey(hash), { type: 'json' })) as TranscriptRecord | null;
    if (!rec || rec.status !== 'active' || rec.publication !== 'pending-review') return json(404, { error: 'not waiting' });
    if (body.action === 'reject') {
      await s.setJSON(recordKey(hash), { ...rec, publication: 'withdrawn', updatedAt: now.toISOString() });
      await s.delete(pendingKey(hash));
      return json(200, { publication: 'withdrawn' });
    }
    if (body.action === 'approve') {
      const why = reviewProblem(body.items);
      if (why) return json(422, { error: why });
      const items = (body.items as PublicItem[]).map((x) => ({ by: x.by, text: x.text }));
      await s.setJSON(publicKey(hash), { items, approvedAt: now.toISOString() });
      await s.setJSON(recordKey(hash), { ...rec, publication: 'public', publicUntil: publicUntilFor(rec.showFor, now), updatedAt: now.toISOString() });
      await s.delete(pendingKey(hash)); // the signed original is not needed any more
      return json(200, { publication: 'public' });
    }
    return json(400, { error: 'action' });
  } catch {
    return json(503, { error: 'store' });
  }
};

export const config = { path: '/api/witnessed-review' };
