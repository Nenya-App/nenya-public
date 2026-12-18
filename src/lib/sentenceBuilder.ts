// The guided sentence builder (docs/coach-stretch-sentence-builder.md): four optional blanks become one sentence the person can still edit.
// Nothing here sends anything; the sentence goes into the message box and is sent only when the person sends the message.

export interface Blanks {
  observation: string;
  feeling: string;
  need: string;
  request: string;
}

/** The text as a blank holds it: trimmed, with a closing full stop, exclamation mark or question mark taken off (the sentence adds its own). */
const clean = (s: string): string => s.trim().replace(/[.!?\s]+$/u, '');

export function composeSentence(b: Blanks): string {
  const obs = clean(b.observation), feel = clean(b.feeling), need = clean(b.need), ask = clean(b.request);
  const clauses = [obs && `When I see or hear ${obs}`, feel && `I feel ${feel}`, need && (feel ? `because I need ${need}` : `I need ${need}`)].filter(Boolean);
  const first = clauses.length ? `${clauses.join(', ')}.` : '';
  const second = ask ? `Would you be willing to ${ask}?` : '';
  return [first, second].filter(Boolean).join(' ');
}

/** The draft with the sentence added after it, or null when it would pass `max` characters (the box is left as it was). */
export function addSentenceToDraft(draft: string, sentence: string, max: number): string | null {
  if (!sentence) return draft;
  const sep = draft.length === 0 || /\s$/.test(draft) ? '' : ' ';
  const next = draft + sep + sentence;
  return next.length <= max ? next : null;
}

/** Stretch's "their side" sentence: said as a guess, never as fact (docs/coach-stretch-their-side.md). */
export function composeGuess(feeling: string, need: string): string {
  const feel = clean(feeling), want = clean(need);
  if (!feel && !want) return '';
  if (!feel) return `I'm guessing they might need ${want}.`;
  return `I'm guessing they might have felt ${feel}${want ? ` because they might need ${want}` : ''}.`;
}
