import { useState } from 'react';

// "Something went wrong" for the writing helper: a short list of reasons. It sends no words, and nobody is asked who they are: tapping a reason adds one to a count (the same plain daily total as
// "This was a mistake") and nothing else leaves the page.
const HELPER_REASON_LABELS: [string, string][] = [
  ['helper-unclear', 'It didn’t say what I meant'],
  ['helper-added', 'It added something I didn’t write'],
  ['helper-upsetting', 'It was upsetting'],
  ['helper-topic', 'It should have said no, or said no when it shouldn’t'],
  ['helper-other', 'Something else'],
];

export function HelperReport() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<'idle' | 'sent' | 'failed'>('idle');
  const send = async (kind: string): Promise<void> => {
    try {
      const res = await fetch('/api/mistake', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind }) });
      setState(res.ok ? 'sent' : 'failed');
    } catch {
      setState('failed');
    }
  };
  if (state === 'sent') return <p role="status" className="text-xs text-muted-foreground">Thank you. That was counted. Nothing you wrote was sent.</p>;
  return (
    <div className="space-y-2">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="min-h-11 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
        Something went wrong
      </button>
      {open && (
        <ul className="space-y-1" aria-label="What went wrong">
          {HELPER_REASON_LABELS.map(([kind, label]) => (
            <li key={kind}>
              <button type="button" onClick={() => void send(kind)} className="min-h-11 rounded-md border border-border px-3 py-1 text-sm">{label}</button>
            </li>
          ))}
        </ul>
      )}
      {state === 'failed' && <p role="status" className="text-xs text-muted-foreground">That did not go through. You can try again.</p>}
    </div>
  );
}
