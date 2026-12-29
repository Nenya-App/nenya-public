import { useEffect, useRef, useState, type ReactNode } from 'react';
import { REGION_REASON } from '../lib/coachService';
import { Button } from '../app/components/ui/button';
import { ArrowLeft, Wind } from 'lucide-react';
import { IpExplainer } from './IpExplainer';
import { OWNER_TOKEN_KEY } from '../lib/deviceMemory';
import { CoachOffNotice } from './CoachOffNotice';
import { StateNotice } from './StateNotice';
import { coachShape } from '../lib/coachShape';
import { AgeGate } from './AgeGate';

import { MinimalFooter } from '../app/components/MinimalFooter';
import { AboutPageLink } from '../app/components/AboutPageLink';
// The coach is open only to connections our host places in the United States (src/lib/coachRegion.ts). The page asks the
// server once; the server enforces it on every message regardless, so a failed check here simply lets the page continue.

type State = { kind: 'checking' } | { kind: 'allowed' } | { kind: 'off' } | { kind: 'denied'; country: string | null } | { kind: 'state' } | { kind: 'age' };

export function countryName(code: string | null): string | null {
  if (!code) return null;
  try {
    const name = new Intl.DisplayNames(['en'], { type: 'region' }).of(code);
    return name && name !== code ? name : null;
  } catch {
    return null;
  }
}

// `footer`: the page that holds the gate has no footer of its own to put under the notice (the app's coach screen), so the notice carries the small one.
export function RegionGate({ children, onBack, onBreathe, footer = false }: { children: ReactNode; onBack?: () => void; onBreathe?: () => void; footer?: boolean }) {
  const [state, setState] = useState<State>({ kind: 'checking' });
  const helperShape = coachShape(import.meta.env, 'VITE_COACH_SHAPE') === 'helper';
  useEffect(() => {
    let on = true;
    // The owner's token, if this browser has one, goes with the check (the same header the coach's messages carry), so the owner is let through anywhere.
    let headers: Record<string, string> = {};
    try {
      const t = localStorage.getItem(OWNER_TOKEN_KEY);
      if (t) headers = { 'x-nenya-owner': t };
    } catch {
      /* storage unavailable: no token */
    }
    fetch('/api/coach?region', { cache: 'no-store', headers })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { allowed?: boolean; country?: string | null; enabled?: boolean; stateOpen?: boolean; age?: { required?: boolean; ok?: boolean } } | null) => {
        if (!on) return;
        // Off for everyone comes first: nobody is told about a country when the coach is not running at all.
        setState(j && j.enabled === false ? { kind: 'off' } : j && j.allowed === false ? { kind: 'denied', country: j.country ?? null } : j && j.stateOpen === false ? { kind: 'state' } : j?.age?.required && !j.age.ok ? { kind: 'age' } : { kind: 'allowed' });
      })
      .catch(() => on && setState({ kind: 'allowed' }));
    return () => {
      on = false;
    };
  }, []);
  if (state.kind === 'checking') {
    return (
      <p role="status" className="px-4 py-8 text-center text-muted-foreground">
        Checking whether the coach is available here&hellip;
      </p>
    );
  }
  if (state.kind === 'off') return <CoachOffNotice onBack={onBack} onBreathe={onBreathe} footer={footer} />;
  if (state.kind === 'state') return <StateNotice what={helperShape ? 'The writing helper' : 'The coach'} onBack={onBack} onBreathe={onBreathe} />;
  if (state.kind === 'age') return <AgeGate onPass={() => setState({ kind: 'allowed' })} onBack={onBack} onBreathe={onBreathe} />;
  if (state.kind === 'denied') return <RegionNotice country={state.country} onBack={onBack} onBreathe={onBreathe} footer={footer} />;
  return <>{children}</>;
}

/** What a visitor outside the United States sees: why, and what an IP address is and how Nenya uses it. */
export function RegionNotice({ country, onBack, onBreathe, inline = false, footer = false }: { country: string | null; onBack?: () => void; onBreathe?: () => void; inline?: boolean; footer?: boolean }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!inline) headingRef.current?.focus({ preventScroll: true });
  }, [inline]);
  const name = countryName(country);
  const placed = country
    ? `Our host placed your connection in ${name ? `${name} (${country})` : country}.`
    : inline
      ? 'Our host placed your connection outside the United States, or could not place it.'
      : 'Our host could not tell which country your connection is in.';
  const H = inline ? 'h2' : 'h1';
  const breathe = onBreathe ? (
    <Button onClick={onBreathe} className="gap-2">
      <Wind className="size-4" aria-hidden="true" />
      Open the breathing tool
    </Button>
  ) : (
    <Button asChild className="gap-2">
      <a href="/">
        <Wind className="size-4" aria-hidden="true" />
        Open the breathing tool
      </a>
    </Button>
  );

  return (
    <Scroll inline={inline}>
    <section
      className={inline ? 'space-y-4 rounded-2xl border border-border bg-card p-5' : 'mx-auto w-full max-w-xl space-y-6 px-4 py-6 md:px-6'}
      aria-labelledby="region-title"
      data-region-notice
    >
      <H id="region-title" ref={headingRef} tabIndex={-1} className={`${inline ? 'text-xl' : 'text-2xl md:text-3xl'} outline-none`}>
        The coach is available only in the United States, for now
      </H>
      <p>
        {placed} {REGION_REASON} Nothing you could type here has been sent.
      </p>
      <p>
        The rest of Nenya works everywhere. The breathing tool, the six Lenses and the report you can make from them run in your
        browser. Anything that sends something to us or to another service says so where you use it.
      </p>
      <p>
        <AboutPageLink page="coach-region" detail="Where the Coach Is Open" />
      </p>

      <IpExplainer level={inline ? 3 : 2} />

      <div className="flex flex-wrap items-center gap-4">
        {breathe}
        {onBack && (
          <Button variant="outline" onClick={onBack} className="gap-2">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back
          </Button>
        )}
      </div>
    </section>
    {footer && !inline && <MinimalFooter />}
    </Scroll>
  );
}

/** As a page of its own, the notice fills the space it is given and scrolls inside it; shown inside the conversation, it scrolls with the conversation. */
function Scroll({ inline, children }: { inline: boolean; children: ReactNode }) {
  return inline ? <>{children}</> : <div className="scroll-container size-full overflow-y-auto">{children}</div>;
}
