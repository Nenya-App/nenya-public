import { useCallback, useEffect, useRef, useState } from 'react';
import { KidCoreProvider, KidSessionProvider, KidAgeGate, KidAgeGatePass, KidAgeGatePending, KidAgeGateFail, KidAgeGateProhibited, KidAgeGateError } from '@k-id/core-react';
import { afterReply, pollStep, type AgeReply, type AgeStep } from '../lib/ageFlow';
import { AGE_CHECK_ERROR, AGE_CHECK_FAILED, AGE_CHECK_PROHIBITED, AGE_CHECK_WAITING } from '../lib/ageCheckCopy';

// k-ID's age gate, and nothing else of it: this file is loaded only after the visitor presses "Start the adult check" (src/coach/AgeGate.tsx), so none of
// k-ID's or Google's code runs for anyone who does not ask for the coach. The page never decides anything itself: each result goes to /api/age-pass, which asks
// k-ID with the secret key and sets the pass cookie (netlify/functions/age-pass.mts).
async function ask(body: { claimToken: string } | { ticket: string }): Promise<AgeReply> {
  try {
    const res = await fetch('/api/age-pass', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' });
    const j = (await res.json()) as AgeReply;
    return j && typeof j.status === 'string' ? j : { status: 'error' };
  } catch {
    return { status: 'error' };
  }
}

const POLL_MS = 5000;

export default function KidFlow({ publishableKey, baseUrl, onPass, onLeave }: { publishableKey: string; baseUrl: string; onPass: () => void; onLeave: () => void }) {
  const [round, setRound] = useState(0); // remounting the provider is how k-ID's gate starts over
  const [phase, setPhase] = useState<AgeStep['phase']>('gate');
  const [ticket, setTicket] = useState<string | null>(null); // set while k-ID waits on the visitor
  const live = useRef(true);
  useEffect(() => () => void (live.current = false), []);

  const settle = useCallback(
    (r: AgeReply) => {
      if (!live.current) return;
      const step = afterReply(r);
      setTicket(step.ticket);
      setPhase(step.phase);
      if (step.passed) onPass();
    },
    [onPass],
  );

  // While k-ID waits on the visitor's own check, ask our server (which asks k-ID) every few seconds until it settles. k-ID's box stays on the page.
  useEffect(() => {
    if (!ticket) return;
    let failures = 0;
    const timer = setInterval(async () => {
      const r = await ask({ ticket });
      const next = pollStep(failures, r);
      failures = next.failures;
      if (!next.stop) return;
      clearInterval(timer);
      settle(r);
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [ticket, settle]);

  const again = () => {
    setTicket(null);
    setPhase('gate');
    setRound((n) => n + 1);
  };

  const declare = publishableKey.startsWith('kgp_test_')
    ? { permissions: [{ name: 'ai-chat' as const }], privacyPolicyUrl: 'https://nenya.biz/about/terms', termsOfServiceUrl: 'https://nenya.biz/about/terms', supportEmail: 'info@nenya.biz', iconUrl: 'https://nenya.biz/icons/icon-512.png' }
    : undefined;

  const leave = (
    <button type="button" onClick={onLeave} className="min-h-11 px-2 text-sm text-muted-foreground underline">
      Back
    </button>
  );
  const retry = (
    <button type="button" onClick={again} className="min-h-11 rounded-md border border-border px-4 py-2 text-sm">
      Try again
    </button>
  );

  if (phase === 'failed' || phase === 'error')
    return (
      <div className="space-y-3" role="alert">
        <p className="text-sm">{phase === 'failed' ? AGE_CHECK_FAILED : AGE_CHECK_ERROR}</p>
        <div className="flex flex-wrap gap-3">
          {retry}
          {leave}
        </div>
      </div>
    );

  return (
    <KidCoreProvider publishableKey={publishableKey} baseUrl={baseUrl} {...(declare ? { declare } : {})}>
      <KidSessionProvider
        key={round}
        jurisdiction="auto"
        onClaim={(token: string) => {
          void ask({ claimToken: token }).then(settle);
        }}
      >
        <KidAgeGate>
          <KidAgeGatePass>
            <p role="status" className="text-sm">Confirming with k-ID&hellip;</p>
          </KidAgeGatePass>
          <KidAgeGatePending>
            <p role="status" className="text-sm">{AGE_CHECK_WAITING}</p>
          </KidAgeGatePending>
          <KidAgeGateFail>
            <div className="space-y-3" role="alert">
              <p className="text-sm">{AGE_CHECK_FAILED}</p>
              {retry}
            </div>
          </KidAgeGateFail>
          <KidAgeGateProhibited>
            <p role="alert" className="text-sm">{AGE_CHECK_PROHIBITED}</p>
          </KidAgeGateProhibited>
          <KidAgeGateError>
            <div className="space-y-3" role="alert">
              <p className="text-sm">{AGE_CHECK_ERROR}</p>
              {retry}
            </div>
          </KidAgeGateError>
        </KidAgeGate>
      </KidSessionProvider>
    </KidCoreProvider>
  );
}
