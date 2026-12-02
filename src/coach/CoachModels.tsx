// Which model writes the replies, as the coach's opening screen says it (owner, 2026-11-28). A list, so that another model is another row
// when one is offered; today there is one and nothing to choose. Which one shows follows the build's provider switch (src/lib/coachService.ts);
// the names match the site's own (MODEL_NAMES in aboutNenya.ts, checked by tests/coach-choices.test.mjs). A site that sets COACH_MODEL to
// something else must change this too.
import { onWorkersAi } from '../lib/coachService';

export const COACH_MODELS: { name: string; runBy: string; about: string[] }[] = onWorkersAi()
  ? [{
      name: 'Gemma 4 (26B-A4B)',
      runBy: 'Cloudflare, an outside service',
      about: [
        'It is an open model. The limits on the coach come from its written rules and from Nenya’s own checks, which are simple and can miss things.',
        'Your message goes to our server first. It swaps some names and numbers for blanks and checks the words. Cloudflare reads your message to answer it. It is not hidden from Cloudflare.',
      ],
    }]
  : [{
      name: 'Gemma 4 26B A4B Uncensored',
      runBy: 'Venice AI, an outside service',
      about: [
        'It is an open model. “Uncensored” is Venice’s word for a model that refuses little on its own. So the limits on the coach come from Nenya’s own checks, which are simple and can miss things.',
        'Your message goes to our server first. It swaps some names and numbers for blanks, checks the words, and encrypts it before sending it to Venice. Our server reads your message, so this is not encryption all the way from your device.',
      ],
    }];

export function CoachModels() {
  return (
    <section className="space-y-2 rounded-2xl border border-border bg-card/50 p-4 text-sm" aria-labelledby="coach-models-title">
      <h2 id="coach-models-title" className="font-medium">Which model writes the replies</h2>
      <ul className="space-y-2">
        {COACH_MODELS.map((m) => (
          <li key={m.name} className="space-y-1">
            <p><span className="font-medium">{m.name}</span>, run by {m.runBy}.</p>
            {m.about.map((line) => <p key={line} className="text-muted-foreground">{line}</p>)}
          </li>
        ))}
      </ul>
      {COACH_MODELS.length === 1 && <p className="text-muted-foreground">There is no other model to choose today.</p>}
    </section>
  );
}
