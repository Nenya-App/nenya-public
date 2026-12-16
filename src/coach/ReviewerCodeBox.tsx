import { useState } from 'react';
import { Button } from '../app/components/ui/button';
import { checkReviewerCode, removeReviewerCode, reviewOn, saveReviewerCode, useReviewerCode, readReviewerCode, type CheckResult } from './reviewerCode';

// Where an invited reviewer enters their code (docs/coach-review-panel-scope.md). Shown only in a build with VITE_COACH_REVIEW=on. The code is checked with the server first
// and kept on this device only if it is valid, until the reviewer removes it. It is never shown back.
const SAID: Record<CheckResult, string> = {
  valid: 'The code is valid. It is kept on this device until you remove it.',
  invalid: 'That code was not accepted. Check it and try again, or ask the person who gave it to you. Nothing was kept.',
  limited: 'Too many codes were tried from this connection today. Please try again tomorrow.',
  error: 'The code could not be checked just now. Nothing was kept. Please try again later.',
};

export function ReviewerCodeBox() {
  const has = useReviewerCode();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  if (!reviewOn()) return null;

  const check = async (value: string, keep: boolean) => {
    if (!value.trim() || busy) return;
    setBusy(true);
    setSaid('');
    const r = await checkReviewerCode(value);
    if (r === 'valid' && keep) {
      saveReviewerCode(value);
      setCode('');
    }
    // A kept code that is no longer valid (the owner withdrew it) is not removed without the reviewer's say: they are told and can remove it.
    setSaid(keep || r !== 'invalid' ? SAID[r] : 'This code is no longer accepted. You can remove it from this device below.');
    setBusy(false);
  };

  return (
    <details className="mx-auto w-full max-w-2xl px-4 pb-3 text-sm">
      <summary className="flex min-h-11 cursor-pointer items-center text-foreground underline underline-offset-4">Reviewer code (for invited reviewers)</summary>
      <div className="mt-2 space-y-3 rounded-xl border border-border bg-card p-4">
        <p>
          If Nenya invited you to review the coach, enter your code here. It is kept on this device until you remove it. It raises your daily allowance of messages and lets
          you score a conversation when you send its signed transcript. Every safety check still runs as for anyone.
        </p>
        <p>Your reviews are stored with the label of your code, so Nenya knows who sent them. Other reviewers do not see your scores.</p>
        {has ? (
          <div className="space-y-2">
            <p>A reviewer code is kept on this device.</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={busy} onClick={() => void check(readReviewerCode(), false)}>
                Check it again
              </Button>
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => {
                  removeReviewerCode();
                  setSaid('The code was removed from this device.');
                }}
              >
                Remove it from this device
              </Button>
            </div>
          </div>
        ) : (
          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              void check(code, true);
            }}
          >
            <label htmlFor="reviewer-code" className="block font-medium">
              Your reviewer code
            </label>
            <div className="flex flex-wrap gap-2">
              <input
                id="reviewer-code"
                type="password"
                autoComplete="off"
                spellCheck={false}
                value={code}
                maxLength={200}
                onChange={(e) => setCode(e.target.value)}
                className="h-11 min-w-0 flex-1 rounded-md border border-border bg-background px-3 text-base"
              />
              <Button type="submit" variant="outline" disabled={busy || !code.trim()}>
                {busy ? 'Checking…' : 'Check and keep on this device'}
              </Button>
            </div>
          </form>
        )}
        <p role="status" aria-live="polite" className="min-h-5">
          {said}
        </p>
      </div>
    </details>
  );
}
