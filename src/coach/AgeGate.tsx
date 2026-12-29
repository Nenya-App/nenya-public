import { lazy, Suspense, useState } from 'react';
import { AGE_CHECK_COOKIES, AGE_CHECK_HOW, AGE_CHECK_NOT_SET_UP, AGE_CHECK_OTHER, AGE_CHECK_START, AGE_CHECK_TITLE, AGE_CHECK_WHAT_WE_GET, AGE_CHECK_WHY, KID_PRIVACY_URL } from '../lib/ageCheckCopy';

// k-ID's code (and, on the live site, Google's bot check) loads only after the button below is pressed.
const KidFlow = lazy(() => import('./KidFlow'));

const KEY = import.meta.env.VITE_KID_PUBLISHABLE_KEY as string | undefined;
const BASE = import.meta.env.VITE_KID_API_URL as string | undefined;

// What the visitor meets in place of the coach until the server holds their adult pass (src/coach/RegionGate.tsx asks the server; the server enforces it on every message regardless).
export function AgeGate({ onPass, onBack, onBreathe }: { onPass: () => void; onBack?: () => void; onBreathe?: () => void }) {
  const [started, setStarted] = useState(false);
  const configured = !!KEY && !!BASE;
  return (
    <main className="mx-auto h-full min-h-0 w-full max-w-2xl space-y-4 overflow-y-auto p-6" data-age-gate>
      <h1 className="text-xl font-semibold">{AGE_CHECK_TITLE}</h1>
      <p className="text-sm">{AGE_CHECK_WHY}</p>
      <p className="text-sm">{AGE_CHECK_HOW}</p>
      <p className="text-sm">{AGE_CHECK_WHAT_WE_GET}</p>
      <p className="text-sm">{AGE_CHECK_COOKIES}</p>
      <p className="text-sm">
        <a href={KID_PRIVACY_URL} target="_blank" rel="noopener noreferrer" className="underline">k-ID’s privacy policy</a>
      </p>
      {!configured ? (
        <p role="alert" className="text-sm font-medium">{AGE_CHECK_NOT_SET_UP}</p>
      ) : !started ? (
        <button type="button" onClick={() => setStarted(true)} className="min-h-11 rounded-md border border-border px-4 py-2 text-sm font-medium">
          {AGE_CHECK_START}
        </button>
      ) : (
        <section aria-label="Adult check" className="rounded-xl border border-border bg-card/60 p-4">
          <Suspense fallback={<p role="status" className="text-sm">Loading the check&hellip;</p>}>
            <KidFlow publishableKey={KEY!} baseUrl={BASE!} onPass={onPass} onLeave={() => setStarted(false)} />
          </Suspense>
        </section>
      )}
      <p className="text-sm text-muted-foreground">{AGE_CHECK_OTHER}</p>
      <div className="flex gap-3">
        {onBreathe && <button type="button" onClick={onBreathe} className="min-h-11 rounded-md border border-border px-4 py-2 text-sm">The breathing tool</button>}
        {onBack && <button type="button" onClick={onBack} className="min-h-11 px-2 text-sm text-muted-foreground underline">Back</button>}
      </div>
    </main>
  );
}
