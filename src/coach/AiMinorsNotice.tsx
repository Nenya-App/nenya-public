import { AI_MINORS_NOTICE } from '../lib/coachNotices';

// A plain line on each start screen of the coach (the same words everywhere: src/lib/coachNotices.ts). It is text on the page, not a pop-up
// or a box to tick, so it is read with the rest of the screen and needs nothing from the visitor.
export function AiMinorsNotice({ className = '' }: { className?: string }) {
  return (
    <p className={`text-sm font-medium text-foreground ${className}`.trim()} data-ai-minors-notice>
      {AI_MINORS_NOTICE}
    </p>
  );
}
