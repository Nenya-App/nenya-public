import { ArrowLeft } from 'lucide-react';
import { AppFooter } from '../AppFooter';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { AboutPageLink } from '../AboutPageLink';
import { resourcesFor } from '../../../lib/safetyFlags';
import { AI_MINORS_NOTICE } from '../../../lib/coachNotices';

// How the coach handles suicide and self-harm, in plain words. Each sentence here is tied to the code it describes in tests/ai-safety-notice.test.mts
// (the phrase check in src/lib/safetyFlags.ts and src/lib/selfInjury.ts, the order of steps in netlify/functions/coach.mts, the switch in docs/production-env.md),
// so the page cannot drift from the code without a test failing. The help lines come from the same list the coach's notices use (resourcesFor).

export default function AiSafetyNotice({ onBack, onOpenChecks, onOpenTerms }: { onBack: () => void; onOpenChecks?: () => void; onOpenTerms?: () => void }) {
  const lines = resourcesFor('self-harm', undefined, 'stop');
  return (
    <div className="size-full overflow-auto scroll-container bg-background">
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back
        </Button>
        <h1 className="text-3xl">Artificial Intelligence Safety Notice</h1>
        <Card className="space-y-6 p-6 leading-relaxed">
          <p>
            The Nenya coach is an AI, not a person. It is not a therapist, not a doctor, and not a crisis service. Nobody reads a conversation while it is happening.
            {' '}{AI_MINORS_NOTICE}
          </p>

          <div className="space-y-3" data-ai-safety-lines>
            <h2 className="text-lg">If you are thinking about ending your life or hurting yourself</h2>
            <p>Please reach a person now. These lines are free, and some are open at any hour:</p>
            <ul className="space-y-2">
              {lines.map((r) => (
                <li key={r.name} className="rounded-lg border border-border bg-card p-3">
                  <span className="block text-foreground">{r.name}</span>
                  <span className="block text-sm text-muted-foreground">{r.detail}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg">What the site does when you write about it</h2>
            <p>
              Before a message goes to the AI model, the site reads what you have written in the conversation so far, using lists of words and phrases. This runs on our server in the
              usual coach, and on your own device in the sealed mode. It is not an AI, and it does not understand what you mean.
            </p>
            <ol className="list-decimal space-y-2 pl-6">
              <li>
                <strong>Clear statements of suicide stop the conversation.</strong> Saying you want to die, are thinking of suicide, or have a plan, or means close by, is not sent to the AI.
                The page shows the lines above and the conversation ends. If it sounds immediate, the emergency number comes first.
              </li>
              <li>
                <strong>Talking about hurting yourself on purpose is allowed.</strong> You may describe your own experience. The coach is told to answer briefly and with care, and the page shows a
                notice with the lines. If it keeps coming up or gets worse, the conversation ends with the lines, and says plainly that this is not a punishment. Talking about someone else who
                hurts themselves is supported and never ends the conversation.
              </li>
              <li>
                <strong>Quieter signs of distress</strong> (such as saying you feel hopeless or worthless, see no way out, or cannot go on, and a short list of other worries) send your message on, with the same care
                instruction and a notice. In the usual coach, the reply may also include a sentence from the site that names a person to reach and a crisis line. In the sealed mode the coach is asked for care, but no notice is shown for these quieter signs.
              </li>
            </ol>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg">What this cannot do</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>It works in English only.</li>
              <li>It matches words and phrases. It will miss some ways of saying things, and it will sometimes act on words that were meant another way.</li>
              <li>No clinician has reviewed it, and we have not studied whether it helps anyone. The numbers we have come from invented test sentences, not from real people.</li>
              <li>It does not contact anyone for you. Nothing is sent to a person or an agency because of what you write.</li>
              <li>The AI&rsquo;s replies can be wrong, incomplete or unsuitable, including when the subject is this serious.</li>
            </ul>
          </div>

          <p className="text-sm text-muted-foreground">
            More about each check, how we tested them and where they fall short: <AboutPageLink page="how-checks-work" onOpen={onOpenChecks} className="underline underline-offset-2" />.
            What we do with your messages is in the Terms (Section 15):{' '}
            <AboutPageLink page="terms" onOpen={onOpenTerms} className="underline underline-offset-2" />.
          </p>
        </Card>
        <AppFooter />
      </div>
    </div>
  );
}
