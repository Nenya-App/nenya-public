// The page Stripe sends a buyer back to, in its own tab (docs/superpowers/specs/2026-12-29-paid-ai-voice-design.md). It asks for the voice code and
// shows it. The code is kept nowhere on the device: the person copies it into the coach.
import { useEffect, useState } from 'react';
import { Button } from '../app/components/ui/button';
import { USE_STEPS, USE_NOTES, VOICE_CHOICE } from '../lib/voiceInstructions';

/** The Checkout Session id from `/coach#voice=cs_…`, or null on a normal visit. */
export const returnedSession = (hash: string): string | null => /^#voice=(cs_(?:test|live)_[A-Za-z0-9]{1,200})$/.exec(hash)?.[1] ?? null;

type State = { is: 'checking' | 'pending' | 'failed' } | { is: 'code'; code: string } | { is: 'gone' } | { is: 'refused'; reason: string };

/** Where the emailed copy is: Stripe's Link sends the receipt, and the code is on the invoice's item line. */
const INVOICE_NOTE = 'Your invoice from Link, the seller, has the code too, on its item line. Open the receipt Link emails you and choose Download next to the invoice number.';

export function VoiceReturn({ session }: { session: string }) {
  const [state, setState] = useState<State>({ is: 'checking' });
  const [pdfFailed, setPdfFailed] = useState(false);

  const download = async (code: string) => {
    setPdfFailed(false);
    try {
      const { downloadVoiceCodePdf } = await import('../lib/voiceCodePdf');
      await downloadVoiceCodePdf(code);
    } catch {
      setPdfFailed(true);
    }
  };

  const claim = async () => {
    setState({ is: 'checking' });
    try {
      const res = await fetch('/api/voice-claim', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ session }) });
      const out = (await res.json()) as { status?: string; code?: string; reason?: string };
      if (!res.ok) setState({ is: 'failed' });
      else if (out.status === 'granted') setState(out.code ? { is: 'code', code: out.code } : { is: 'gone' });
      else if (out.status === 'refused') setState({ is: 'refused', reason: out.reason ?? '' });
      else setState({ is: 'pending' });
    } catch {
      setState({ is: 'failed' });
    }
  };

  useEffect(() => {
    void claim();
  }, []);

  // The payment's id stays in the address bar so a reload can show the code again, and is taken out once it no longer can.
  useEffect(() => {
    if (state.is === 'gone' || state.is === 'refused') window.history.replaceState(null, '', window.location.pathname);
  }, [state.is]);

  return (
    <main className="mx-auto max-w-md space-y-4 p-6" role="status">
      <h1 className="text-xl font-semibold">{state.is === 'refused' ? 'No voice code' : 'Your voice code'}</h1>
      {state.is === 'checking' && <p>Checking the payment…</p>}
      {state.is === 'code' && (
        <>
          <p className="select-all rounded-md border border-border p-3 font-mono text-lg">{state.code}</p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={() => void download(state.code)}>Download your code (PDF)</Button>
            <Button type="button" variant="outline" onClick={() => void navigator.clipboard?.writeText(state.code)}>Copy the code</Button>
          </div>
          {pdfFailed && <p>The PDF could not be made. Try again, or copy the code.</p>}
          <p>Keep the PDF: Nenya does not keep your name or email, so it cannot send your code to you. Anyone who has the code can use what is left on it.</p>
          <h2 className="text-base font-semibold">How to use it</h2>
          <ol className="list-decimal space-y-1 pl-5">{USE_STEPS.map((step) => <li key={step}>{step}</li>)}</ol>
          {USE_NOTES.map((note) => <p key={note} className="text-sm text-muted-foreground">{note}</p>)}
          <h2 className="text-base font-semibold">Choosing a voice</h2>
          <p>{VOICE_CHOICE}</p>
          <p className="text-sm text-muted-foreground">{INVOICE_NOTE}</p>
        </>
      )}
      {state.is === 'gone' && (
        <>
          <p>This code was already used, or the hour for showing it has passed.</p>
          <p className="text-sm text-muted-foreground">{INVOICE_NOTE}</p>
        </>
      )}
      {state.is === 'refused' && <p>{state.reason === 'outside-us' ? 'The voice is only sold in the United States, so this payment was refunded.' : state.reason === 'reversed' ? 'This payment was refunded, so there is no code.' : 'This payment is not for a voice pack.'}</p>}
      {(state.is === 'pending' || state.is === 'failed') && (
        <>
          <p>{state.is === 'pending' ? 'The payment is not finished yet.' : 'The payment could not be checked just now.'}</p>
          <Button type="button" onClick={() => void claim()}>Try again</Button>
        </>
      )}
    </main>
  );
}
