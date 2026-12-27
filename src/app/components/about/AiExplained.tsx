import { ArrowLeft } from 'lucide-react';
import { AppFooter } from '../AppFooter';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { AboutPageLink } from '../AboutPageLink';
import { COACH_AI_WHAT, COACH_AI_WHO_READS, COACH_NOT_CRISIS, COACH_ADULTS_ONLY } from '../../../lib/coachNotices';

// What AI is, and how the conversational coach uses it, in plain words (owner, 2026-12-27). Every statement here repeats what the Terms (Section 15) and the
// coach's code already say; it adds no new promise. The four notice sentences come from src/lib/coachNotices.ts, the same words the coach's screens show.
// Tests: tests/ai-explained.test.mts.

export default function AiExplained({ onBack, onOpenSafety, onOpenChecks, onOpenTerms }: { onBack: () => void; onOpenSafety?: () => void; onOpenChecks?: () => void; onOpenTerms?: () => void }) {
  return (
    <div className="size-full overflow-auto scroll-container bg-background">
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowLeft className="size-4" aria-hidden="true" /> Back
        </Button>
        <h1 className="text-3xl">What AI Is, and How the Coach Uses It</h1>
        <Card className="space-y-6 p-6 leading-relaxed">
          <div className="space-y-2" data-ai-explained-short>
            <h2 className="text-lg">The short version</h2>
            <p>{COACH_AI_WHAT} {COACH_AI_WHO_READS}</p>
            <p>{COACH_NOT_CRISIS}</p>
            <p className="font-medium">{COACH_ADULTS_ONLY}</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg">What AI is</h2>
            <p>
              The coach is run by a language model, a computer program trained on a very large amount of text. When you write to it, it works out which words are likely to come next and writes a reply from that.
              It does this by pattern. It does not understand you the way a person does, and it does not feel anything about what you tell it.
            </p>
            <ul className="list-disc space-y-2 pl-6">
              <li>It can sound warm and sure of itself and still be wrong, leave things out, or make something up.</li>
              <li>It does not remember you. When a conversation ends, it has nothing left of it.</li>
              <li>It is not a therapist, a doctor or a friend, and it cannot take responsibility for what you do with a reply.</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg">How the coach uses it</h2>
            <p>
              The coach is an optional place to put words to what you feel and need, using the ideas of Nonviolent Communication. The AI writes the replies. Nenya wrote the instructions it follows, and Nenya does not run the AI itself:
              a company outside Nenya does. The start screen says which service runs your conversation before you begin, and that service&rsquo;s own terms and privacy policy apply to what it receives.
            </p>
            <p>The site works around the AI in these ways:</p>
            <ul className="list-disc space-y-2 pl-6">
              <li>Before a message is sent, the page replaces some common identifiers (email addresses, phone numbers, street addresses, some names) with placeholders. This is not a guarantee, so please leave out names and contact details.</li>
              <li>Every message is checked for signs of crisis first. A clear sign stops the conversation, and the message is not sent to the AI. See the <AboutPageLink page="ai-safety-notice" inline onOpen={onOpenSafety} />.</li>
              <li>The site writes some of the words itself: the greeting, the closing message and the safety notices. These are not AI output, and they are marked as the site&rsquo;s own.</li>
              <li>The site may change or replace parts of a reply, for example when a reply promises something it cannot keep. The Terms list every kind of change (Section 15).</li>
              <li>There are limits on how many conversations the free coach can start in a day.</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg">Who can read what you type</h2>
            <p>
              Nobody at Nenya reads a conversation while it is happening, and we do not keep it. We see your words only if you choose to send them to us or share them yourself, for example in a report or a signed transcript.
            </p>
            <p>
              The AI service that writes the replies does receive your words, because it cannot answer without them. What it does with them is set out in its own terms and privacy policy, which the start screen links to.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg">What it cannot do</h2>
            <ul className="list-disc space-y-2 pl-6">
              <li>It is not a crisis service and cannot help in an emergency. It does not contact anyone for you. If you are in danger or thinking of hurting yourself, call or text 988 in the US, or call your local emergency number.</li>
              <li>The safety checks read English only and work by matching words and phrases, so they miss some things.</li>
              <li>No clinician has reviewed the coach, and we have not studied whether it helps anyone.</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg">Who it is for</h2>
            <p>The coach is for people 18 and older. {COACH_ADULTS_ONLY}</p>
          </div>

          <p className="text-sm text-muted-foreground">
            More: <AboutPageLink page="how-checks-work" onOpen={onOpenChecks} className="underline underline-offset-2" />.
            What we do with your messages is in the Terms (Section 15): <AboutPageLink page="terms" onOpen={onOpenTerms} className="underline underline-offset-2" />.
          </p>
        </Card>
        <AppFooter />
      </div>
    </div>
  );
}
