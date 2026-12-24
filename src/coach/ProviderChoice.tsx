import type { ReactNode } from 'react';
import { AiMinorsNotice } from './AiMinorsNotice';
import { Button } from '../app/components/ui/button';
import { Card } from '../app/components/ui/card';
import { CHOICE_FOOTER, CHOICE_HEADING, CHOICE_INTRO, SERVICE_FACTS, SERVICE_ORDER } from '../lib/providerChoice';
import type { ServiceId } from '../lib/coachService';

// The choice point (owner, 2026-12-11): at the start of the coach, which outside service runs this conversation. The two are laid out side by side, row by
// row, with the same rows in the same order. The words are in src/lib/providerChoice.ts. The choice is for the whole conversation: the page cannot change it
// and neither can the server (it rides in the ticket), so another service means a new conversation.
export default function ProviderChoice({ offered, onChoose, onBack, pageReader }: { offered: ServiceId[]; onChoose: (id: ServiceId) => void; onBack?: () => void; pageReader?: ReactNode }) {
  const shown = SERVICE_ORDER.filter((id) => offered.includes(id));
  return (
    <section className="space-y-6" aria-labelledby="provider-choice-title" data-read-page>
      <header className="space-y-3">
        <h1 id="provider-choice-title" tabIndex={-1} ref={(el) => el?.focus({ preventScroll: true })} className="text-2xl outline-none md:text-3xl">{CHOICE_HEADING}</h1>
        {pageReader}
        <AiMinorsNotice />
        {CHOICE_INTRO.map((t) => <p key={t} className="text-muted-foreground">{t}</p>)}
      </header>
      <div className={`grid gap-4 ${shown.length > 1 ? 'md:grid-cols-2' : ''}`}>
        {shown.map((id) => {
          const f = SERVICE_FACTS[id];
          return (
            <Card key={id} className="flex flex-col gap-3 p-5" role="group" aria-labelledby={`provider-${id}-name`}>
              <div>
                <h2 id={`provider-${id}-name`} className="text-lg">{f.name}</h2>
                <p className="text-sm text-muted-foreground">Run by {f.runBy}. The model is {f.model}.</p>
              </div>
              <p className="text-sm text-muted-foreground">{f.modelNote}</p>
              <dl className="space-y-3 text-sm">
                {f.rows.map((row) => (
                  <div key={row.label}>
                    <dt className="font-medium">{row.label}</dt>
                    <dd className="text-muted-foreground">{row.text}</dd>
                  </div>
                ))}
              </dl>
              <Button className="mt-auto" onClick={() => onChoose(id)} aria-describedby={`provider-${id}-name`}>
                Use {f.name}
              </Button>
            </Card>
          );
        })}
      </div>
      {CHOICE_FOOTER.map((t) => <p key={t} className="text-xs text-muted-foreground">{t}</p>)}
      {onBack && (
        <Button variant="ghost" onClick={onBack}>
          ← Back
        </Button>
      )}
    </section>
  );
}
