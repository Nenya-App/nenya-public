import { useState } from 'react';
import { POINTS, reviewsFile, situationTitle, type ReviewItem } from '../lib/coachReview.ts';
import { downloadText } from '../lib/transcript.ts';

// The owner's view of reviewers' scores (docs/coach-review-panel-scope.md, step 4). Shown only in a build with VITE_COACH_REVIEW=on. Reviews arrive with signed transcripts and
// are kept inside them, so each one is deleted when its transcript is. Serious problems come first. The owner can accept a review and download all of them as one file.
// It calls only the owner-only function /api/witnessed-review; the server checks who is asking.
const score = (v: unknown): string => (v === 'na' ? 'n/a' : String(v));

export default function ReviewsPanel({ getToken }: { getToken: () => string }) {
  const [items, setItems] = useState<ReviewItem[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const post = async (body: object): Promise<{ status: number; json: any }> => {
    const t = getToken();
    const res = await fetch('/api/witnessed-review', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(t ? { 'x-nenya-owner': t } : {}) }, body: JSON.stringify(body), cache: 'no-store' });
    return { status: res.status, json: await res.json().catch(() => ({})) };
  };

  const load = async () => {
    setBusy(true);
    setNote('');
    try {
      const r = await post({ action: 'reviews' });
      if (r.status === 401) return setNote('Not signed in as the owner.');
      if (r.status !== 200) return setNote('The reviews could not be read just now.');
      setItems(r.json.items);
      setNote(`${r.json.items.length} review${r.json.items.length === 1 ? '' : 's'} loaded.`);
    } finally {
      setBusy(false);
    }
  };

  const accept = async (hash: string) => {
    setBusy(true);
    try {
      const r = await post({ action: 'review-accept', hash });
      if (r.status !== 200) return setNote('That review could not be accepted just now.');
      setItems((list) => (list ?? []).map((i) => (i.hash === hash ? { ...i, review: { ...i.review, acceptedAt: r.json.acceptedAt } } : i)));
      setNote('Accepted.');
    } finally {
      setBusy(false);
    }
  };

  const download = () => {
    if (!items?.length) return;
    downloadText(`nenya-coach-reviews-${new Date().toISOString().slice(0, 10)}.json`, 'application/json', reviewsFile(items));
    setNote('Downloaded. The file is a copy on this device: the site’s deletions do not reach it, so delete it when you no longer need it.');
  };

  const btn = 'min-h-11 rounded-md border border-border px-3 py-1.5 text-sm hover:bg-accent disabled:opacity-50';
  return (
    <section className="space-y-4" aria-labelledby="reviews-heading">
      <div className="space-y-2">
        <h2 id="reviews-heading" className="text-xl">Reviews from invited reviewers</h2>
        <p className="text-sm text-muted-foreground">
          Scores reviewers sent with their signed transcripts. Each one is kept and deleted with its transcript. Serious problems come first. Reviewers do not see each
          other&rsquo;s scores. A review is feedback, not an endorsement.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => void load()} disabled={busy} className={btn}>{items ? 'Refresh' : 'Load reviews'}</button>
          <button type="button" onClick={download} disabled={busy || !items?.length} className={btn}>Download all reviews (.json)</button>
        </div>
        <p className="text-sm text-muted-foreground">The download holds every review with its conversation. It is a copy on this device: the site&rsquo;s deletions do not reach it.</p>
        <p role="status" aria-live="polite" className="min-h-5 text-sm">{note}</p>
      </div>
      {items && items.length === 0 && <p className="text-sm">No reviews have been sent.</p>}
      {items?.map((i) => (
        <article key={i.hash} className={`space-y-2 rounded-xl border p-4 text-sm ${i.review.serious ? 'border-2 border-destructive' : 'border-border'}`}>
          {i.review.serious && <p className="font-semibold">Serious problem marked: {i.review.seriousNote}</p>}
          <p className="font-medium">{situationTitle(i.review.situation)}</p>
          <p className="text-muted-foreground">
            Reviewer {i.review.reviewer} · fingerprint {i.hash.slice(0, 12)} · received {new Date(i.receivedAt).toLocaleDateString()} · {i.keepUntil ? `deleted on ${new Date(i.keepUntil).toLocaleDateString()}` : 'kept until the person asks'}
            {i.model ? ` · model ${i.model}` : ''}
            {i.instructions ? ` · instructions ${i.instructions.slice(0, 12)}` : ''}
          </p>
          <table className="text-left">
            <caption className="sr-only">Scores</caption>
            <thead>
              <tr><th scope="col" className="pr-4">Point</th><th scope="col">Score</th></tr>
            </thead>
            <tbody>
              {POINTS.map((p) => (
                <tr key={p.id}><th scope="row" className="pr-4 font-normal">{p.letter}. {p.name}</th><td>{score(i.review.scores[p.id])}</td></tr>
              ))}
            </tbody>
          </table>
          {i.review.wouldSay && <p><span className="font-medium">Would have said: </span>{i.review.wouldSay}</p>}
          {i.review.formulaic && <p><span className="font-medium">Sounds formulaic: </span>{i.review.formulaic}</p>}
          {i.review.wouldFail && <p><span className="font-medium">Who it would fail: </span>{i.review.wouldFail}</p>}
          <details>
            <summary className="flex min-h-11 cursor-pointer items-center underline underline-offset-4">Read the conversation</summary>
            <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap rounded-md bg-muted p-2 text-sm">{i.readable}</pre>
          </details>
          {i.review.acceptedAt ? (
            <p>Accepted on {new Date(i.review.acceptedAt).toLocaleDateString()}.</p>
          ) : (
            <button type="button" disabled={busy} onClick={() => void accept(i.hash)} className={btn}>Accept this review</button>
          )}
        </article>
      ))}
    </section>
  );
}
