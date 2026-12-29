import { useEffect, useRef, type ReactNode } from 'react';
import { Button } from '../app/components/ui/button';
import { ArrowLeft, Wind } from 'lucide-react';
import { MinimalFooter } from '../app/components/MinimalFooter';

// What a visitor sees when the coach is switched off on this site (the server's `enabled`, read by RegionGate). The page says so up front,
// so nobody writes a message to find out. Nothing is sent from here, and the crisis line stays on the screen.
export function CoachOffNotice({ onBack, onBreathe, footer = false }: { onBack?: () => void; onBreathe?: () => void; footer?: boolean }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);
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
    <Scroll>
      <section className="mx-auto w-full max-w-xl space-y-6 px-4 py-6 md:px-6" aria-labelledby="coach-off-title" data-coach-off-notice>
        <h1 id="coach-off-title" ref={headingRef} tabIndex={-1} className="text-2xl md:text-3xl outline-none">
          The coach is switched off right now
        </h1>
        <p>Nothing you could type here would be sent. The coach will be back on this page when it is switched on again.</p>
        <p>
          The rest of Nenya works as usual. The breathing tool, the six Lenses and the report you can make from them run in your browser.
        </p>
        <p>If you are in danger or crisis right now, call or text 988 (US and Canada), or call your local emergency number.</p>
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
      {footer && <MinimalFooter />}
    </Scroll>
  );
}

function Scroll({ children }: { children: ReactNode }) {
  return <div className="scroll-container size-full overflow-y-auto">{children}</div>;
}
