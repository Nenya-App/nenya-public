import { useState } from 'react';
import { turnHelperOff } from '../lib/helperOff';
import { HELPER_DAILY_LIMIT } from '../lib/helperLimits';

// For parents and guardians: what the writing helper is, what it does and does not do, and how to turn it off on a device. Plain statements of what the page does today; no claims about benefit.
// The wording is a draft for the owner's approval before it is published (docs/writing-helper.md).
export function HelperParents({ onClose, onTurnedOff }: { onClose: () => void; onTurnedOff: () => void }) {
  const [failed, setFailed] = useState(false);
  const off = () => {
    const saved = turnHelperOff(typeof window === 'undefined' ? null : window.localStorage);
    if (saved) onTurnedOff();
    else setFailed(true);
  };
  return (
    <section aria-label="For parents" className="space-y-3 rounded-xl border border-border bg-card/60 p-4 text-sm" data-helper-parents>
      <h2 className="text-lg font-semibold">For parents and guardians</h2>
      <p>This is an AI writing helper, not a person. A young person types what happened in their own words and it offers one suggestion for clearer words, labelled as written by an AI. It does not chat, ask questions about feelings, or remember anyone.</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>Nobody is asked how old they are. It works the same way for everyone.</li>
        <li>It can be used {HELPER_DAILY_LIMIT === 5 ? 'five' : HELPER_DAILY_LIMIT} times a day, and it closes one hour after the first use.</li>
        <li>It does not keep what is written, and it has no accounts, ads or notifications.</li>
        <li>It says no to sexual content, getting drugs or alcohol, losing weight fast, threats, and hiding things from a parent. Where there are signs of danger, it shows help lines instead of a suggestion.</li>
        <li>Every notice has “a grown-up you trust” and one tap to call or text 988 (in the US, any time).</li>
        <li>It can make mistakes. “Something went wrong” sends us a count and nothing you or they wrote.</li>
      </ul>
      <p className="font-medium">Turning it off</p>
      <p>The button below turns the helper off in this browser, on this device. It is not a lock and not a parental control: clearing the browser’s data turns the helper back on, and so does another browser or device. For a firmer block, use your device’s own controls.</p>
      <p className="flex flex-wrap gap-3">
        <button type="button" onClick={off} className="min-h-11 rounded-md border border-border px-4 py-2 font-medium">Turn this off on this device</button>
        <button type="button" onClick={onClose} className="min-h-11 rounded-md px-3 py-2 text-muted-foreground underline">Close</button>
      </p>
      {failed && <p role="status">This browser would not keep that setting, so the helper is still on. Private browsing and some privacy settings do this.</p>}
      <p>If something is weighing on a young person, a grown-up they trust is the best place to start. In the US, call or text 988 any time:</p>
      <p className="flex gap-3">
        <a href="tel:988" className="min-h-11 rounded-md border border-border px-3 py-2 underline">Call 988</a>
        <a href="sms:988" className="min-h-11 rounded-md border border-border px-3 py-2 underline">Text 988</a>
      </p>
    </section>
  );
}
