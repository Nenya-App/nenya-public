import { termsReceiptForRequest } from '../lib/visitConsent';
import { useEffect, useRef, useState } from 'react';
import { Download, KeyRound, Send, Share2 } from 'lucide-react';
import { CONTACT_EMAIL, REVIEW_DAYS, KEEP_KEY_PLANNED, KEEP_KEY_POLICY, KEEP_KEY_SHARE, KEEP_KEY_TITLE, KEEP_KEY_WARNING } from '../lib/keepTheKey';
import { describeChoices } from '../lib/transcriptPolicy';
import { cardById } from '../lib/learningCards';
import { stopLevelFlagged } from '../lib/publicCopy';
import { TranscriptChoices, choicesToSend, emptyChoices, type ChoiceState } from './TranscriptChoices';
import { Button } from '../app/components/ui/button';
import { AfterSending } from '../app/components/DeletionCode';
import { DUPLICATE_MESSAGE } from '../lib/reportSubmission';
import { Textarea } from '../app/components/ui/textarea';
import { readableWithBlock } from '../lib/verifyTranscript';
import { checkNotesFor, siteMessagesFor } from '../lib/siteMessages';
import {
  downloadText,
  readableTranscript,
  signedJson,
  transcriptFilename,
  type Receipt,
  type SessionColors,
  type SignedTranscript,
  type TranscriptMsg,
} from '../lib/transcript';

import { consentField } from '../lib/healthConsent';
import { ReviewPanel, emptyReview, reviewBlocksSend, reviewToSend, type ReviewState } from './ReviewPanel';
import { reviewOn, reviewerHeader, useReviewerCode } from './reviewerCode';

const ENDPOINT = '/api/coach';
const MAX_SHARE_CHARS = 19000; // the report form's limit is 20,000

interface TranscriptToolsProps {
  messages: TranscriptMsg[];
  session: SessionColors;
  /** The reflection summary the visitor chose to share, if any. */
  context?: string;
  /** Ticket from the last reply. Absent before the first reply. */
  ticket?: string;
  /** The site ended the conversation by stopping the last message (it never reached the AI). The signed copy then includes that message. */
  stopped?: boolean;
  /** The number of exchanges in a full conversation (the greeting and closing message depend on it). */
  maxTurns?: number;
  /** The replies the site wrote itself as pre-written answers (index in the conversation, and the answer's title). */
  answered?: { index: number; title: string; partial?: boolean }[];
  /** Cards the site offered under replies, with the server's proof of each (the server records only the ones it can prove). */
  offers?: { after: number; id: string; proof: string }[];
  /** Changes the site made to replies, with the server's proof (recorded only when the server can prove them). */
  edits?: { after: number; kind: 'added' | 'removed' | 'removed-care'; n: number; proof: string }[];
  /** The summary the person asked for (docs/request-a-summary-scope.md), with the server's proof. The signed transcript carries it only if it is here, and the server only if the proof checks. */
  summary?: { text: string; proof: string } | null;
}

type Share = 'closed' | 'preview' | 'sending' | 'sent' | 'error' | 'duplicate';

// Everything here is the visitor's choice. Signing sends the conversation back to
// our server once more (it was already there, turn by turn) so it can confirm it
// is untouched and date it. Nothing is stored. Sharing with Nenya shows exactly
// what would be sent first.
export function TranscriptTools({ messages, session, context = '', ticket, stopped = false, maxTurns = 5, answered = [], offers = [], edits = [], summary = null }: TranscriptToolsProps) {
  const editList = edits.map((e) => ({ after: e.after, kind: e.kind, n: e.n }));
  const offeredTitles = offers.flatMap((o) => { const t = cardById(o.id)?.title; return t ? [{ after: o.after, title: t }] : []; });
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [signed, setSigned] = useState<SignedTranscript | null>(null);
  const signedRef = useRef<SignedTranscript | null>(null); // the latest, for handlers that run before a re-render
  const [signNote, setSignNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [share, setShare] = useState<Share>('closed');
  const [note, setNote] = useState('');
  // Whether the visitor has saved a copy carrying the signature (the .json, or the readable .txt, which ends with the signed block).
  // Either works at /my-transcript; without one they cannot change or delete what they sent there.
  const [keptKey, setKeptKey] = useState(false);
  const [noKeyOk, setNoKeyOk] = useState(false);

  // A signature covers exactly the messages that existed when it was made. If the
  // conversation moves on, the old one no longer applies.
  useEffect(() => {
    setReceipt(null);
    setSigned(null);
    setSignNote('');
    setShare('closed');
    setKeptKey(false);
    setNoKeyOk(false);
  }, [messages.length, summary?.text]);

  // A conversation stopped on its first message has no earlier exchange, so it has no ticket and needs none.
  const canSign = stopped ? !!ticket || messages.length === 1 : !!ticket;

  const getReceipt = async (): Promise<Receipt | null> => {
    if (receipt) return receipt;
    if (!canSign) return null;
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'receipt', ...consentField(), messages, session, ...(termsReceiptForRequest() ? { terms: termsReceiptForRequest() } : {}), ...(offers.length ? { offers } : {}), ...(edits.length ? { edits } : {}), ...(summary ? { summary: { text: summary.text, proof: summary.proof } } : {}), ...(context ? { context } : {}), ticket, ...(stopped ? { stopped: true } : {}) }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { receipt: Receipt; transcript: SignedTranscript };
      setReceipt(data.receipt);
      setSigned(data.transcript);
      signedRef.current = data.transcript;
      setSignNote('');
      return data.receipt;
    } catch {
      setSignNote('Signing is not available right now, so this copy is unsigned.');
      return null;
    }
  };

  const downloadSigned = async () => {
    setBusy(true);
    const r = await getReceipt();
    setBusy(false);
    if (r && signedRef.current) {
      downloadText(transcriptFilename(r, 'json'), 'application/json', signedJson(signedRef.current, r));
      setKeptKey(true);
    }
  };

  const readableText = (r: Receipt | null): string => {
    const readable = readableTranscript(messages, session, r, context, signedRef.current?.meta, signedRef.current?.site ?? siteMessagesFor(messages, maxTurns, answered, context, offeredTitles, editList, summary?.text ?? null), signedRef.current?.checks ?? checkNotesFor(messages, context));
    // A signed copy carries the signed file at its end, so the readable text can be checked against it (see /verify/).
    return r && signedRef.current ? readableWithBlock(readable, { transcript: signedRef.current, receipt: r }) : readable;
  };

  // "Save or send to myself": the device's own share sheet (Mail, Notes, Files, Messages...). The file goes from this device to wherever the person
  // chooses; nothing passes through Nenya and no address is recorded. It shares the readable .txt, which ends with the signed block and so works at
  // /my-transcript (browsers refuse to share .json files). It is built here without waiting on the network, because Safari only opens the sheet
  // straight from a tap; the button is only shown once the transcript is signed.
  const shareFile = (): File | null => {
    if (!receipt || !signedRef.current || typeof File === 'undefined') return null;
    return new File([readableText(receipt)], transcriptFilename(receipt, 'txt'), { type: 'text/plain' });
  };
  const canShareFile = (() => {
    try {
      const f = shareFile();
      return !!f && typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [f] });
    } catch {
      return false;
    }
  })();
  const shareToSelf = async () => {
    const f = shareFile();
    if (!f) return;
    try {
      await navigator.share({ files: [f], title: 'My signed Nenya transcript' });
      setKeptKey(true); // only a completed share counts; cancelling throws and changes nothing
    } catch {
      /* cancelled, or the device could not share: the download button is still there */
    }
  };

  const downloadReadable = async () => {
    setBusy(true);
    const r = await getReceipt();
    setBusy(false);
    downloadText(transcriptFilename(r, 'txt'), 'text/plain', readableText(r));
    if (r && signedRef.current) setKeptKey(true);
  };

  const openShare = async () => {
    setBusy(true);
    await getReceipt();
    setBusy(false);
    setShare('preview');
  };

  const shareText = readableTranscript(messages, session, receipt, context, signed?.meta, signed?.site ?? siteMessagesFor(messages, maxTurns, answered, context, offeredTitles, editList, summary?.text ?? null), signed?.checks ?? checkNotesFor(messages, context));
  const tooLong = shareText.length > MAX_SHARE_CHARS;

  // Only a signed transcript can be sent. The function checks the signature first, then forwards the readable text (rebuilt
  // from the signed transcript, so it is exactly the text shown above) with the signed file.
  const [choices, setChoices] = useState<ChoiceState>(emptyChoices());
  const [consentReceipt, setConsentReceipt] = useState<string | null>(null);
  const toSend = choicesToSend(choices);
  // A reviewer's scores (docs/coach-review-panel-scope.md): only in a build with VITE_COACH_REVIEW=on and with a reviewer code kept on this device. A started review must be
  // finished, or left out, before anything is sent. It goes with the transcript under the same choices.
  const hasReviewerCode = useReviewerCode();
  const reviewing = reviewOn() && hasReviewerCode;
  const [review, setReview] = useState<ReviewState>(emptyReview());
  const reviewBody = reviewing ? reviewToSend(review) : null;
  const reviewHolds = reviewing && reviewBlocksSend(review);
  const [reviewRefused, setReviewRefused] = useState('');

  const sendToNenya = async () => {
    if (reviewHolds || tooLong || share === 'sending' || !receipt || !signedRef.current || !toSend || !(keptKey || noKeyOk)) return;
    setShare('sending');
    setReviewRefused('');
    try {
      const res = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(reviewBody ? reviewerHeader() : {}) },
        body: JSON.stringify({ signed: { transcript: signedRef.current, receipt }, note: note.trim(), choices: toSend, ...(reviewBody ? { review: reviewBody } : {}) }),
      });
      // A review the server would not take: nothing was kept. Say why, so the reviewer can fix it or send without the review.
      if (res.status === 400 && reviewBody) {
        const j = (await res.json().catch(() => ({}))) as { reason?: unknown };
        if (j.reason === 'reviewer' || j.reason === 'review') {
          setReviewRefused(j.reason === 'reviewer' ? 'Your reviewer code was not accepted (it may have been withdrawn), so nothing was sent. You can untick the review to send the transcript without it.' : 'The review was not in a form the site accepts, so nothing was sent. Check each part and try again.');
          setShare('preview');
          return;
        }
      }
      // The same signed transcript with the same choices is already on file: nothing changed and nothing new was kept (netlify/functions/report.mts).
      if (res.status === 409) {
        setShare('duplicate');
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      // With a signing key the site answers with the person's consent receipt (what they agreed to, signed); they are offered it to keep.
      if (res.status === 200) {
        try {
          const j = (await res.json()) as { consentReceipt?: unknown };
          if (j.consentReceipt) setConsentReceipt(JSON.stringify(j.consentReceipt, null, 2) + '\n');
        } catch {
          /* no receipt; the conversation was still sent */
        }
      }
      setShare('sent');
    } catch {
      setShare('error');
    }
  };

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card p-5" aria-label="Keep a record">
      <h2 className="text-lg">Keep a record or report a problem</h2>
      <p className="text-sm text-muted-foreground">
        {canSign
          ? stopped
            ? 'The site stopped your last message with its safety check. If you think that was a mistake, Nenya can sign and date the conversation, including the message that was stopped, so no one can alter it and the check can be shown exactly. The signed copy also shows what the site displayed and, for a flagged message, why the check flagged it. Signing sends the conversation to our server once; nothing is stored, and you keep the file. You can also send the signed transcript to us, with a note.'
            : 'Nenya can sign and date the conversation so far so no one can alter it afterward. It also shows the words the site displayed and, if the safety check flagged a message, why. Nothing is stored; you keep the file. You can also send the signed transcript to us, with a note, if something went wrong.'
          : 'This conversation ended before it could be signed. You can still keep a readable copy.'}
      </p>
      <div className="flex flex-wrap gap-2">
        {canSign && (
          <Button variant="outline" size="sm" onClick={downloadSigned} disabled={busy} className="gap-2">
            <Download className="size-4" />
            Signed transcript (.json)
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={downloadReadable} disabled={busy} className="gap-2">
          <Download className="size-4" />
          Readable copy (.txt)
        </Button>
        {canSign && share === 'closed' && (
          <Button variant="outline" size="sm" onClick={openShare} disabled={busy} className="gap-2">
            <Send className="size-4" />
            Report or send verified transcript
          </Button>
        )}
      </div>
      {signNote && <p className="text-xs text-muted-foreground">{signNote}</p>}
      {receipt && !keptKey && share !== 'preview' && share !== 'sending' && share !== 'error' && (
        <KeepKeyNotice onDownload={downloadSigned} onShare={canShareFile ? shareToSelf : undefined} busy={busy} />
      )}

      {(share === 'preview' || share === 'sending' || share === 'error') && (
        <div className="space-y-3 rounded-lg border border-border p-3">
          <p className="text-xs text-muted-foreground">
            This is exactly what Nenya would receive, together with the signed file so that we can check it was not changed. Please check it
            contains nothing you want to keep private.
          </p>
          <p className="text-xs text-muted-foreground">
            Names and contact details were replaced with placeholders on your device as you wrote, but names are not always caught. What you send is kept in our private store, and a person at Nenya reads it there. If you see a name or detail in the text below that you do not want us to have, close this and download the transcript instead, or delete it afterward at nenya.biz/my-transcript.
          </p>
          {keptKey ? (
            <p className="text-xs text-muted-foreground">
              You have downloaded the signed transcript. Keep it somewhere safe: it is what lets you change or delete what you send, at nenya.biz/my-transcript.
            </p>
          ) : (
            <KeepKeyNotice onDownload={downloadSigned} onShare={canShareFile ? shareToSelf : undefined} busy={busy}>
              <label className="flex items-start gap-2 text-xs">
                <input type="checkbox" className="mt-0.5 size-4" checked={noKeyOk} onChange={() => setNoKeyOk((x) => !x)} />
                <span>I understand that if I send this without keeping the signed file, I cannot use nenya.biz/my-transcript, and changing or deleting it means emailing {CONTACT_EMAIL} for a review that can take up to {REVIEW_DAYS} days.</span>
              </label>
            </KeepKeyNotice>
          )}
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-md bg-muted p-2 text-xs">{shareText}</pre>
          <label className="block space-y-1 text-xs text-muted-foreground">
            <span>What would you like us to know? (optional, sent with the transcript)</span>
            <Textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={1000}
              rows={3}
              className="resize-none text-sm"
              placeholder="For example: what felt wrong, or what you would change."
            />
          </label>
          {reviewing && <ReviewPanel value={review} onChange={setReview} />}
          {reviewRefused && <p role="alert" className="text-sm text-destructive">{reviewRefused}</p>}
          <TranscriptChoices value={choices} onChange={setChoices} messages={messages} publishBlocked={stopLevelFlagged(signed ?? signedRef.current)} />
          {tooLong && <p className="text-xs text-destructive">This is too long to send. Download it instead.</p>}
          {!keptKey && !noKeyOk && <p className="text-xs text-muted-foreground">To send, first download the signed transcript above, or tick the box to say you understand what happens without it.</p>}
          <div className="flex items-center gap-3">
            <Button size="sm" onClick={sendToNenya} disabled={reviewHolds || tooLong || share === 'sending' || !toSend || !(keptKey || noKeyOk)}>
              {share === 'sending' ? 'Sending…' : reviewBody ? 'Send review' : 'Send'}
            </Button>
            <button
              type="button"
              onClick={() => setShare('closed')}
              className="text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              Cancel
            </button>
          </div>
          {share === 'error' && (
            <p role="alert" className="text-xs text-destructive">
              That did not send. You can email info@nenya.biz instead.
            </p>
          )}
        </div>
      )}
      {share === 'sent' && <p className="text-xs text-muted-foreground" role="status">Thank you. Your transcript was sent{toSend ? `. You chose: ${describeChoices({ uses: toSend.uses, keep: toSend.keep, adult: true, terms: toSend.terms, portions: toSend.portions })}` : ''}. {keptKey ? ' To change or take back any of it, keep the signed file you downloaded and show it at nenya.biz/my-transcript.' : ''}</p>}
      {share === 'duplicate' && (
        <div role="status" className="space-y-2 rounded-lg border border-border p-3 text-xs">
          <p>{DUPLICATE_MESSAGE.replace('the deletion code you were given still works', 'the signed file you hold still works at nenya.biz/my-transcript')}</p>
          <p className="text-muted-foreground">If you want to send it with different choices, open the form again and change them.</p>
          <AfterSending fromCoach />
          <Button variant="outline" size="sm" onClick={() => setShare('closed')}>Close</Button>
        </div>
      )}
      {share === 'sent' && (
        <div className="space-y-1 text-xs">
          <p className="text-muted-foreground">Your transcript page is where you take back or change what you sent. It needs the signed file.</p>
          <AfterSending fromCoach />
        </div>
      )}
      {share === 'sent' && !keptKey && <KeepKeyNotice onDownload={downloadSigned} onShare={canShareFile ? shareToSelf : undefined} busy={busy} />}
      {share === 'sent' && consentReceipt && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Your consent receipt is a small file, signed by Nenya, that says what you agreed to and when. It is your own record, and it does not contain the conversation.</p>
          <Button variant="outline" size="sm" className="gap-2" onClick={() => downloadText(`nenya-consent-receipt-${(receipt?.hash ?? 'transcript').slice(0, 8)}.json`, 'application/json', consentReceipt)}>
            <Download className="size-4" />
            Consent receipt (.json)
          </Button>
        </div>
      )}
    </section>
  );
}

// The warning shown until the visitor has saved a signed copy: the file is their key to what they sent.
function KeepKeyNotice({ onDownload, onShare, busy, children }: { onDownload: () => void; onShare?: () => void; busy: boolean; children?: React.ReactNode }) {
  return (
    <div role="note" aria-label={KEEP_KEY_TITLE} className="space-y-2 rounded-lg border border-amber-500/60 bg-amber-500/10 p-3 text-xs">
      <p className="flex items-center gap-2 text-sm font-medium text-foreground">
        <KeyRound className="size-4 shrink-0" aria-hidden />
        {KEEP_KEY_TITLE}
      </p>
      <p className="text-foreground">{KEEP_KEY_WARNING}</p>
      <p className="text-muted-foreground">{KEEP_KEY_POLICY}</p>
      <Button variant="outline" size="sm" onClick={onDownload} disabled={busy} className="gap-2">
        <Download className="size-4" />
        Download signed transcript (.json)
      </Button>
      {onShare && (
        <>
          <Button variant="outline" size="sm" onClick={onShare} disabled={busy} className="ml-2 gap-2">
            <Share2 className="size-4" />
            Save or send to myself
          </Button>
          <p className="text-muted-foreground">{KEEP_KEY_SHARE}</p>
        </>
      )}
      {children}
      <p className="text-muted-foreground">{KEEP_KEY_PLANNED}</p>
    </div>
  );
}
