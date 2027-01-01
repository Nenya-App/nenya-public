// nenya.biz/coach#voice-refund: a buyer gives their voice code and an unused pack is refunded at once (netlify/functions/voice-refund.mts).
import { useId, useState } from 'react';
import { Button } from '../app/components/ui/button';

export const isRefundVisit = (hash: string): boolean => hash === '#voice-refund';

const ANSWERS: Record<string, string> = {
  refunded: 'Refunded in full. The money goes back to the card or account you paid with, and the code no longer works.',
  used: 'Some of this code\u2019s characters have been used, so it cannot be refunded. If the voice did not work, write to info@nenya.biz.',
  'too-old': 'This pack was bought more than 30 days ago, so it cannot be refunded here.',
  reversed: 'This code has already been refunded or ended.',
  'not-found': 'No purchase was found for that code. Check it. If you have only just paid, try again in a few minutes. Otherwise write to info@nenya.biz.',
  failed: 'The refund could not be made just now. Try again, or write to info@nenya.biz.',
};

export function VoiceRefund() {
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState('');
  const inputId = useId();
  const ask = async () => {
    setBusy(true);
    setAnswer('');
    try {
      const res = await fetch('/api/voice-refund', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: typed }) });
      const out = (await res.json()) as { status?: string; reason?: string };
      setAnswer(ANSWERS[(res.ok && (out.status === 'refunded' ? 'refunded' : out.reason)) || 'failed'] ?? ANSWERS.failed);
    } catch {
      setAnswer(ANSWERS.failed);
    }
    setBusy(false);
  };
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="text-xl font-semibold">Refund a voice pack</h1>
      <p>A pack can be refunded within 30 days of buying it, if none of its characters have been used. The refund is the full price, and the code stops working.</p>
      <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); void ask(); }}>
        <label htmlFor={inputId}>Voice code</label>
        <input id={inputId} className="rounded-md border border-border bg-background px-2 py-1 font-mono" autoComplete="off" spellCheck={false} value={typed} onChange={(e) => setTyped(e.target.value)} />
        <Button type="submit" disabled={busy || !typed.trim()}>Refund this code</Button>
      </form>
      <p role="status">{busy ? 'Checking\u2026' : answer}</p>
    </main>
  );
}
