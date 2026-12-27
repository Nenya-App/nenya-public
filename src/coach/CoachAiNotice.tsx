import { COACH_AI_WHAT, COACH_AI_WHO_READS, COACH_NOT_CRISIS, COACH_ADULTS_ONLY } from '../lib/coachNotices';
import { AboutPageLink } from '../app/components/AboutPageLink';

// The plain notice at the start of each screen of the conversational coach (the same words everywhere: src/lib/coachNotices.ts). It is text on the page,
// not a pop-up or a box to tick, so it is read with the rest of the screen and needs nothing from the visitor. The link opens the explainer in a new tab so a conversation is not lost.
export function CoachAiNotice({ className = '' }: { className?: string }) {
  return (
    <div className={`space-y-1 text-sm text-foreground ${className}`.trim()} data-coach-ai-notice>
      <p><strong>{COACH_AI_WHAT}</strong> {COACH_AI_WHO_READS}</p>
      <p>{COACH_NOT_CRISIS}</p>
      <p className="font-medium">{COACH_ADULTS_ONLY}</p>
      <p className="text-muted-foreground"><AboutPageLink page="ai-explained" detail="What AI Is, and How the Coach Uses It" newTab /></p>
    </div>
  );
}
