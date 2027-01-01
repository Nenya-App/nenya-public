// nenya.biz/voice: paying for a voice pack in Stripe's form, on a page of Nenya's own (docs/superpowers/specs/2026-12-29-voice-buy-page-design.md).
// It opens in a new tab, so a conversation stays where it was. After paying, the tab goes to the code screen (/coach#voice=…).
import { useEffect, useRef, useState } from 'react';
import { EmergencyExitDock } from '../app/components/EmergencyExit';
import { MinimalFooter } from '../app/components/MinimalFooter';
import { Button } from '../app/components/ui/button';
import { PRICE_CENTS, type Tier } from '../lib/voiceCatalog';
import { paymentForm, type PaymentForm } from './stripeForm';

const KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined;
const ON = import.meta.env.VITE_VOICE_SALES === 'on' && !!KEY;
const TIERS = import.meta.env.VITE_VOICE_TIERS === 'on';
const price = (tier: Tier): string => `$${PRICE_CENTS[tier] / 100}`;
const asked = (): Tier | null => { const t = new URLSearchParams(window.location.search).get('tier'); return t === 'basic' || t === 'premium' ? t : null; };

const WRONG: Record<string, string> = {
  region: 'The voice is only sold in the United States.',
  full: 'Sales are full for today.',
};

export default function VoicePage() {
  const box = useRef<HTMLDivElement>(null);
  const form = useRef<PaymentForm | null>(null);
  const busy = useRef(false);
  const [state, setState] = useState<'choose' | 'loading' | 'paying'>('choose');
  const [failed, setFailed] = useState('');

  const buy = async (tier: Tier | null) => {
    if (busy.current) return;
    busy.current = true;
    setFailed('');
    setState('loading');
    form.current?.destroy(); // one form at a time
    form.current = null;
    try {
      form.current = await paymentForm(KEY!, async () => {
        const res = await fetch('/api/voice-checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(tier ? { tier } : {}) });
        const out = (await res.json()) as { clientSecret?: string; error?: string };
        if (!res.ok || !out.clientSecret) throw new Error(out.error ?? 'checkout');
        return out.clientSecret;
      });
      form.current.mount(box.current!);
      setState('paying');
    } catch (e) {
      setFailed(WRONG[(e as Error).message] ?? 'The payment form could not be opened. Nothing was charged.');
      setState('choose');
    }
    busy.current = false;
  };

  // A press on "Buy" in the coach already said which pack.
  useEffect(() => {
    const tier = asked();
    if (ON && TIERS && tier) void buy(tier);
    return () => form.current?.destroy();
  }, []);

  return (
    <>
      <EmergencyExitDock show />
      <main className="mx-auto max-w-xl space-y-4 p-6">
        <h1 className="text-xl font-semibold">Buy the AI voice</h1>
        {!ON ? (
          <p>The AI voice is not on sale.</p>
        ) : (
          <>
            <p>A pack is 100,000 characters of an AI voice that reads the coach&rsquo;s replies aloud, paid once, plus any tax. It is sold to adults, 18 or older, in the United States. Link, Stripe&rsquo;s payment service, is the seller.</p>
            <p className="text-sm text-muted-foreground">An unused pack can be refunded within 30 days at <a className="underline" href="/coach#voice-refund">nenya.biz/coach#voice-refund</a>. <a className="underline" href="/about/terms" target="_blank" rel="noopener">Terms and Privacy Policy</a>.</p>
            <div className="flex flex-wrap gap-2">
              {TIERS ? (
                <>
                  <Button type="button" variant="outline" disabled={state === 'loading'} onClick={() => void buy('basic')}>Basic, {price('basic')}</Button>
                  <Button type="button" variant="outline" disabled={state === 'loading'} onClick={() => void buy('premium')}>Premium, {price('premium')}</Button>
                </>
              ) : (
                <Button type="button" variant="outline" disabled={state === 'loading'} onClick={() => void buy(null)}>Pay {price('basic')}</Button>
              )}
            </div>
            <p role="status">{state === 'loading' ? 'Opening the payment form…' : failed}</p>
            <div ref={box} />
          </>
        )}
      </main>
      <MinimalFooter />
    </>
  );
}
