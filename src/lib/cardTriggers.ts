// Offering the idea and pattern cards from the person's own words (owner, 2026-12-17). For testing on a dev site only: the coach function uses this only where COACH_CARD_DRAFTS=on.
// Phrase matching, English only, our own phrases: it misses much and can be wrong. It offers a card under a reply; the model is told nothing and nothing is kept.
import { showsControlOrFear } from './coachModules.ts';
import { judgmentIn } from './judgment.ts';
import { MAX_OFFERS, isFramed } from './learningOffer.ts';
import { wellbeingKind } from './wellbeingSigns.ts';

interface Rule { id: string; test: (text: string) => boolean }
const has = (...res: RegExp[]) => (t: string): boolean => res.every((r) => r.test(t));

// The narrower patterns come first; general judgment comes last.
const RULES: Rule[] = [
  { id: 'web-09', test: has(/\b(make up|made up|move on|moved on)\b/, /\b(keeps? (happening|coming back)|happens? again)\b/) },
  { id: 'web-04', test: has(/\bsame (fight|argument)\b/, /\b(again|over and over|every time|keep)/) },
  { id: 'web-05', test: has(/\b(asked and asked|keep asking|asked (him|her|them) (so many times|over and over))\b/, /\b(nothing (ever )?changes|still)\b/) },
  { id: 'web-02', test: has(/\bnothing i do matters\b/, /\b(worn out|exhausted|drained|no energy|burnt? out)\b/) },
  { id: 'web-06', test: has(/\b(looking after|caring for|take care of|taking care of|look after) (my|our) (mother|father|mom|dad|parents?|partner|husband|wife|child|son|daughter)\b/, /\b(nothing left|exhausted|drained|worn out|no energy)\b/) },
  { id: 'web-03', test: has(/\bpart of me\b.*\bpart of me\b/) },
  { id: 'web-07', test: has(/\b(always|was) told (me )?(that )?i (could not|couldn't|was not|wasn't|would never|can't|cannot)\b/) },
  { id: 'web-08', test: has(/\bi have to\b/, /\bno (other )?choice\b/) },
  { id: 'web-01', test: has(/\b(he|she|they|my \w+) (never (listens?|hears?)|(ignores|brushes|dismisses) me)\b/) },
  { id: 'idea-05', test: has(/\b(he|she|they|my [\w ]{1,20}?)(\s+(is|are)|'s|'re)\s+(a |an |such a |totally |so |just )?(narcissist|toxic|evil|psychopath|sociopath|monster)\b/) },
  { id: 'idea-01', test: has(/\bi (feel|felt) (so |really )?(ignored|used|rejected|abandoned|manipulated|disrespected|betrayed|unappreciated|taken for granted|attacked|judged|dismissed|unheard)\b/) },
  { id: 'idea-03', test: has(/\bi need (him|her|them|my \w+) to \w+/) },
  { id: 'idea-09', test: (t) => { const j = judgmentIn(t); return j.who === 'self' && !j.strong; } },
  { id: 'idea-02', test: (t) => judgmentIn(t).who === 'others' },
];

/** The card to offer for the latest message, or null. `userTexts` is every message the person has written, latest last. */
export function patternCardFor(userTexts: string[], shown: string[], available: string[]): { id: string; because: string } | null {
  if (shown.length >= MAX_OFFERS) return null;
  const raw = userTexts.at(-1) ?? '';
  // No card about judging or patterns where the conversation shows control or fear, where there are signs about eating, mood and the like, or where the words are someone else's.
  if (showsControlOrFear(userTexts) || wellbeingKind(raw) || isFramed(raw)) return null;
  const text = raw.toLowerCase().replace(/[‘’]/g, "'");
  const rule = RULES.find((r) => available.includes(r.id) && !shown.includes(r.id) && r.test(text));
  return rule ? { id: rule.id, because: 'pattern' } : null;
}
