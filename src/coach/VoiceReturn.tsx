// The page Stripe sends a buyer back to, in its own tab (docs/superpowers/specs/2026-12-29-paid-ai-voice-design.md). It asks for the voice code and
// shows it. The code is kept nowhere on the device: the person copies it into the coach.
import { useEffect, useState } from 'react';
import { Button } from '../app/components/ui/button';

/** The Checkout Session id from `/coach#voice=cs_…`, or null on a normal visit. */
export const returnedSession = (hash: string): string | null => /^#voice=(cs_(?:test|live)_[A-Za-z0-9]{1,200})$/.exec(hash)?.[1] ?? null;

type State = { is: 'checking' | 'pending' | 'failed' } | { is: 'code'; code: string } | { is: 'gone' } | { is: 'refused'; reason: string };

export function VoiceReturn({ session }: { session: string }) {
  const [state, setState] = useState<State>({ is: 'checking' });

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
          <Button type="button" variant="outline" onClick={() => void navigator.clipboard?.writeText(state.code)}>Copy the code</Button>
          <p>Write it down or save it now. Nenya does not keep your name or email, so it cannot send it to you. Go back to your conversation and paste it under &ldquo;AI voice&rdquo;.</p>
        </>
      )}
      {state.is === 'gone' && <p>This code was already used, or the hour for showing it has passed.</p>}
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
