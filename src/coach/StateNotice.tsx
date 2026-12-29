import { resourcesFor } from '../lib/safetyFlags';

// Shown in place of the writing helper (or the conversation) where it is closed. It does not name a state: our host's guess of where a connection is can be wrong, and the
// page says so. The crisis lines are here too, so nobody who arrives in a hard moment meets a closed door with nothing behind it.
export function StateNotice({ what = 'The writing helper', onBack, onBreathe }: { what?: string; onBack?: () => void; onBreathe?: () => void }) {
  const lines = resourcesFor('self-harm');
  return (
    <main className="mx-auto w-full max-w-2xl space-y-4 p-6" data-state-notice>
      <h1 className="text-xl font-semibold">{what} isn’t open where you are right now</h1>
      <p className="text-sm">The breathing tool is. We can only see your location roughly, so we’re sorry if we’ve got it wrong.</p>
      <section aria-label="Help" className="space-y-2 rounded-xl border border-border bg-card/60 p-4">
        <p className="text-sm font-medium">Talk with a grown-up you trust. In the US, you can call or text 988 any time.</p>
        <p className="flex flex-wrap gap-3 text-sm">
          <a href="tel:988" className="min-h-11 rounded-md border border-border px-3 py-2 underline">Call 988</a>
          <a href="sms:988" className="min-h-11 rounded-md border border-border px-3 py-2 underline">Text 988</a>
        </p>
        <ul className="space-y-1 text-sm">
          {lines.map((r) => (
            <li key={r.name}>
              <strong>{r.href ? <a href={r.href} className="underline">{r.name}</a> : r.name}</strong>: {r.detail}
            </li>
          ))}
        </ul>
      </section>
      <div className="flex gap-3">
        {onBreathe && <button type="button" onClick={onBreathe} className="min-h-11 rounded-md border border-border px-4 py-2 text-sm">The breathing tool</button>}
        {onBack && <button type="button" onClick={onBack} className="min-h-11 px-2 text-sm text-muted-foreground underline">Back</button>}
      </div>
    </main>
  );
}
