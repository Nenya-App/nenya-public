// Sends a signed coach-demo transcript to Nenya, but only a genuine one. The function checks everything the signature
// can prove before anything is forwarded: the shape, the hash, the Ed25519 signature, and that the key is one of
// Nenya's own (the current signing key, or an earlier one listed in COACH_ACCEPTED_KEY_IDS). An unsigned or altered
// transcript is refused with a short code. A valid one is rebuilt as readable text from the signed transcript itself
// (so what is read is what was signed), with a `checked` field only this function can produce (an HMAC of the hash under
// the ticket secret) and whether the receipt is in the 30-day log. A valid transcript is kept in the site's private store (never in the form, never in logs or counts) together with a small record of the choices the person
// made (src/lib/transcriptPolicy.ts), keyed by its fingerprint; the owner's notification email carries only the fingerprint and the choices.
import { noticeDecoyCode } from '../../src/lib/decoyCheck.ts';
import { coachShape } from '../../src/lib/coachShape.ts';
import { getStore } from '@netlify/blobs';
import { createHmac } from 'node:crypto';
import { addCount } from '../../src/lib/counters.ts';
import { hostAllowed, storeNameFrom } from '../../src/lib/originHosts.ts';
import { receiptRecordedOn } from '../../src/lib/receiptLog.ts';
import { readableTranscript, type Receipt, type SignedTranscript } from '../../src/lib/transcript.ts';
import { sanitizePlainText } from '../../src/lib/textSanitize.ts';
import { signedProblem } from '../../src/lib/signedCheck.ts';
import { stopLevelFlagged } from '../../src/lib/publicCopy.ts';
import { signConsent } from '../../src/lib/consentReceipt.ts';
import { findOverlaps, indexOverlap, overlapCodes, type Overlap } from '../../src/lib/overlap.ts';
import { parseReview, REVIEW_ALERT, type StoredReview } from '../../src/lib/coachReview.ts';
import { reviewerLabel } from '../../src/lib/reviewerCodes.ts';
import { describeChoices, inboxKey, isIdenticalResend, mergeResend, newRecord, parseChoices, pendingKey, recordKey, type InboxEntry, type TranscriptRecord } from '../../src/lib/transcriptPolicy.ts';
import { formHeaders } from '../../src/lib/formPostKey.ts';

const ROUTE = '/api/report';
const MAX_BODY = 40000;
const MAX_READABLE = 19000; // the form's limit is 20,000
const MAX_NOTE = 1000;
const FORM = 'verified-transcript';

// Tests give the function a fake store; in production this is always the Netlify store.
let storeOverride: ReturnType<typeof getStore> | null = null;
export const __useStoreForTests = (s: unknown): void => {
  storeOverride = s as ReturnType<typeof getStore> | null;
};
const privateStore = () => storeOverride ?? getStore(storeNameFrom(process.env.COACH_STORE_NAME));


const reply = (status: number, body?: unknown): Response =>
  new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const problem = (signed: unknown): string | null => signedProblem(signed, process.env);

export default async (req: Request): Promise<Response> => {
  const url = new URL(req.url);
  if (url.pathname !== ROUTE) return reply(404, { error: 'not found' });
  if (req.method !== 'POST') return reply(405, { error: 'method' });
  // The writing helper (COACH_SHAPE=helper) takes no conversations: nothing is sent to us from it.
  if (coachShape(process.env) === 'helper') return reply(503, { error: 'shape' });

  // A courtesy check against casual misuse, as in the coach function.
  let originHost = '';
  try {
    const o = req.headers.get('origin');
    originHost = o ? new URL(o).hostname : '';
  } catch {
    originHost = '';
  }
  if (!hostAllowed(originHost, process.env.COACH_EXTRA_HOSTS)) return reply(403, { error: 'origin' });
  if (!(req.headers.get('content-type') || '').includes('application/json')) return reply(415, { error: 'type' });
  const secret = process.env.COACH_TICKET_SECRET;
  if (!secret) return reply(500, { error: 'config' });

  const text = await req.text();
  if (text.length > MAX_BODY) return reply(413, { error: 'size' });

  let store: Parameters<typeof addCount>[0] | null = null;
  try {
    store = privateStore() as unknown as Parameters<typeof addCount>[0];
  } catch {
    store = null;
  }
  const count = async (event: string): Promise<void> => {
    if (store) await addCount(store, event);
  };
  const refuse = async (reason: string): Promise<Response> => {
    await count('coach.report.rejected');
    return reply(400, { error: 'rejected', reason }); // a code only, never the content
  };

  let body: { signed?: unknown; note?: unknown; choices?: unknown; review?: unknown };
  try {
    body = JSON.parse(text);
  } catch {
    return refuse('json');
  }
  const why = problem(body.signed);
  if (why) return refuse(why);
  // What the person allows us to do with it, and for how long. Required: nothing is assumed (docs/transcript-consent-scope.md).
  const choices = parseChoices(body.choices);
  if (!choices) return refuse('choices');

  // A reviewer's scores (docs/coach-review-panel-scope.md), only with the switch on and a valid reviewer code; otherwise a `review` is ignored, as before.
  // Kept under the code's label, never the code. Checked field by field, its free text cleaned as the note is.
  let review: StoredReview | undefined;
  if (body.review !== undefined && process.env.COACH_REVIEW === 'on') {
    const reviewer = await reviewerLabel(req.headers.get('x-nenya-reviewer'), (() => { try { return privateStore() as unknown as { get(key: string, opts?: { type: 'json' }): Promise<unknown> }; } catch { return null; } })());
    if (!reviewer) {
      await noticeDecoyCode('nenya_reviewer', req.headers.get('x-nenya-reviewer'), count);
      return refuse('reviewer');
    }
    const parsed = parseReview(body.review);
    if (!parsed) return refuse('review');
    review = { ...parsed, reviewer };
  }

  const { transcript, receipt } = body.signed as { transcript: SignedTranscript; receipt: Receipt };
  // A conversation in which the site's safety check stopped a message is never offered for publishing, whatever the request says.
  if (choices.uses.includes('publish') && stopLevelFlagged(transcript)) return refuse('publish-not-allowed');
  // The same signed transcript sent again with choices already on file is an identical repeat: refused, nothing changed, nothing new kept. A change of choices is an update
  // (mergeResend: only ever narrower). A transcript that was deleted may be sent again. A new or changed review is not a repeat: it must not be lost because the
  // transcript was sent first.
  let newReviewOnly = false;
  try {
    const earlier = (await privateStore().get(recordKey(receipt.hash), { type: 'json' })) as TranscriptRecord | null;
    if (isIdenticalResend(earlier, choices)) {
      if (review) {
        const kept = ((await privateStore().get(inboxKey(receipt.hash), { type: 'json' })) as InboxEntry | null)?.review;
        newReviewOnly = JSON.stringify({ ...kept, acceptedAt: undefined }) !== JSON.stringify(review);
      }
      if (!newReviewOnly) {
        await count('coach.report.duplicate-refused');
        return reply(409, { error: 'duplicate' });
      }
    }
  } catch {
    /* if the check cannot run, the send goes on and is recorded as before */
  }
  const note = typeof body.note === 'string' ? sanitizePlainText(body.note, MAX_NOTE) : '';
  const readable = readableTranscript(transcript.messages, transcript.session, receipt, transcript.context ?? '', transcript.meta, transcript.site ?? [], transcript.checks ?? []);
  if (readable.length > MAX_READABLE) return refuse('size');

  let recorded: string | null = null;
  try {
    if (store) recorded = await receiptRecordedOn(store as unknown as Parameters<typeof receiptRecordedOn>[0], receipt.hash);
  } catch {
    recorded = null;
  }
  const checked = createHmac('sha256', secret).update(`report-checked|${receipt.hash}`).digest('hex');

  // A small record of the choices and dates, keyed by the transcript's fingerprint (never the conversation), so the keeping time can be kept and the person can
  // take permissions back later with the signed file. Written first: if it cannot be, nothing is kept, because the promise could not be kept.
  const nowDate = new Date();
  let record: TranscriptRecord = newRecord(receipt.hash, choices, nowDate);
  let previous: TranscriptRecord | null = null;
  const permissions = (r: TranscriptRecord) => describeChoices({ uses: r.uses, keep: r.keep, ...(r.portions ? { portions: r.portions } : {}), ...(r.showFor ? { showFor: r.showFor } : {}) });
  // Other submissions that share messages with this one (the same conversation signed at another point, or the same words elsewhere). Flagged for the owner
  // only: each submission keeps its own permissions, and nothing about either one changes (src/lib/overlap.ts). If the check fails, the transcript is still kept.
  let overlaps: Overlap[] | undefined;
  try {
    const ps = privateStore();
    const codes = overlapCodes(transcript.messages, secret);
    overlaps = await findOverlaps(ps, receipt.hash, codes);
    await indexOverlap(ps, receipt.hash, codes);
  } catch {
    overlaps = undefined;
    await count('coach.report.overlap-check-failed');
  }
  try {
    const ps = privateStore();
    previous = (await ps.get(recordKey(receipt.hash), { type: 'json' })) as TranscriptRecord | null;
    if (previous) record = mergeResend(previous, record);
    await ps.setJSON(recordKey(receipt.hash), record);
    // The transcript goes into our own private store (the owner reads it in the admin page), NOT into Netlify Forms: a form submission can only be deleted with an account
    // token, and the notification email below carries no conversation. Everything we hold is deleted here, at the person's request or when their chosen time ends.
    // A review lives inside the inbox entry, so every way the transcript is deleted (withdrawal, expiry, the owner) deletes it too. A resend without one keeps the earlier one.
    const earlierEntry = !review || newReviewOnly ? ((await ps.get(inboxKey(receipt.hash), { type: 'json' })) as InboxEntry | null) : null;
    const keptReview = review ?? earlierEntry?.review;
    const keptNote = note || (newReviewOnly ? (earlierEntry?.note ?? '') : ''); // a review sent afterwards does not wipe the note sent with the transcript
    const entry: InboxEntry = { ...(keptReview ? { review: keptReview } : {}), receivedAt: record.receivedAt, readable, signed: { transcript, receipt }, note: keptNote, checked, issuedRecord: recorded ? `yes (${recorded})` : 'no record (older than 30 days, or not logged)', permissions: permissions(record), keepUntil: record.keepUntil, ...(overlaps ? { overlaps } : { overlapCheck: 'failed' as const }) };
    await ps.setJSON(inboxKey(receipt.hash), entry);
    // Only if they allowed it: the signed conversation waits here for a person to read it before anything is shown (nothing is public until then).
    if (record.uses.includes('publish') && record.publication === 'pending-review') {
      await ps.setJSON(pendingKey(receipt.hash), { transcript, receipt, portions: record.portions ?? 'all', receivedAt: record.receivedAt });
    }
  } catch {
    return reply(503, { error: 'record' });
  }

  // An alert for the owner through the separate form (Netlify emails it): the fingerprint, the person's choices and, with a review, only that one arrived; never the conversation or the note.
  const form = new FormData();
  form.set('form-name', FORM);
  form.set('bot-field', '');
  form.set('receipt-hash', receipt.hash);
  form.set('issued-at', receipt.issuedAt);
  form.set('permissions', permissions(record));
  form.set('keep-until', record.keepUntil ?? 'until the person asks');
  form.set('checked', checked);
  form.set('key-id', receipt.keyId);
  if (review) form.set('review', REVIEW_ALERT); // nothing from the review itself
  try {
    const res = await fetch(`${url.origin}/`, { method: 'POST', body: form, headers: await formHeaders() });
    if (!res.ok) throw new Error('forward');
  } catch {
    await count('coach.report.alert-failed'); // the transcript is safely kept; only the email alert failed, and it is listed in the admin page
  }
  await count('coach.report.verified');
  if (review) {
    await count('coach.report.review');
    if (review.serious) await count('coach.report.review.serious');
  }
  // The person's consent receipt: signed by the site with the same key as the transcripts, so they hold their own proof of what they agreed to (src/lib/consentReceipt.ts). Without
  // a signing key there is no receipt and the answer is as before.
  const consent = signConsent(receipt.hash, choices, new Date(), process.env.COACH_SIGNING_KEY, transcript.meta?.terms ?? null);
  return consent ? new Response(JSON.stringify({ consentReceipt: consent }), { status: 200, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } }) : reply(204);
};

// Literal values on purpose: Netlify reads this block by static analysis. Keep `path` in step with ROUTE above.
export const config = {
  path: '/api/report',
  rateLimit: {
    windowLimit: 5,
    windowSize: 60,
    aggregateBy: ['ip', 'domain'],
  },
};
