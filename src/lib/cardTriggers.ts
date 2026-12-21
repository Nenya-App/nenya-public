// Offering the idea and pattern cards from the person's own words (owner, 2026-12-17). For testing on a dev site only: the coach function uses this only where COACH_CARD_DRAFTS=on.
// Phrase matching, English only, our own phrases: it misses much and can be wrong. It offers a card under a reply; the model is told nothing and nothing is kept.
import { showsControlOrFear } from './coachModules.ts';
import { judgmentIn } from './judgment.ts';
import { mentionsCliche } from './clicheNotice.ts';
import { MAX_OFFERS, isFramed } from './learningOffer.ts';
import { wellbeingKind } from './wellbeingSigns.ts';

/** `reports`: the pattern is usually something that was said TO the person ("he told me to calm down"), so a report of it is the signal, not a reason to stand down. */
interface Rule { id: string; test: (text: string) => boolean; reports?: boolean }
const has = (...res: RegExp[]) => (t: string): boolean => res.every((r) => r.test(t));

// The narrower patterns come first; general judgment comes last.
const RULES: Rule[] = [
  { id: 'web-09', test: has(/\b(make up|made up|move on|moved on)\b/, /\b(keeps? (happening|coming back)|happens? again)\b/) },
  { id: 'web-04', test: has(/\bsame (fight|argument)\b/, /\b(again|over and over|every time|keep)/) },
  { id: 'web-05', test: has(/\b(asked and asked|keep asking|asked (him|her|them) (so many times|over and over))\b/, /\b(nothing (ever )?changes|still)\b/) },
  { id: 'web-02', test: has(/\bnothing i do matters\b/, /\b(worn out|exhausted|drained|no energy|burnt? out)\b/) },
  { id: 'web-06', test: has(/\b(looking after|caring for|take care of|taking care of|look after) (my|our) (mother|father|mom|dad|parents?|partner|husband|wife|child|son|daughter)\b/, /\b(nothing left|exhausted|drained|worn out|no energy)\b/) },
  { id: 'web-03', reports: true, test: has(/\bpart of me\b.*\bpart of me\b/) },
  { id: 'web-07', reports: true, test: has(/\b(always|was) told (me )?(that )?i (could not|couldn't|was not|wasn't|would never|can't|cannot)\b/) },
  { id: 'web-08', test: has(/\bi have to\b/, /\bno (other )?choice\b/) },
  { id: 'web-01', reports: true, test: has(/\b(he|she|they|my \w+) (never (listens?|hears?)|(ignores|brushes|dismisses) me)\b/) },
  // The thinking cards (draft rules, owner, 2026-12-18): what a person says when they are on either end of the move. Narrow on purpose; the coach's own model in Stretch is the other signal.
  { id: 'think-01', reports: true, test: mentionsCliche },
  { id: 'think-02', reports: true, test: has(/\b(what about (when |the time |all the times )?(you|him|her|them|they|me|i)\b|(you'?re|you are) one to talk\b|you (do|did) (it|the same( thing)?) (too|as well)\b|and (you|he|she|they) (don'?t|never|didn'?t)\b[^.?!]{0,30}\b(either|any better)\b)/) },
  { id: 'think-03', reports: true, test: (t) => /\b(just asking (a )?questions?|i'?m just asking|(he|she|they) (keeps?|kept) (asking|questioning)\b[^.?!]{0,50}\b(no matter|whatever|never enough|nothing i (say|answer))|no answer (is|will be|was) (ever )?enough|never satisfied with (my|any) answer)\b/.test(t) },
  { id: 'think-04', reports: true, test: has(/\b(only|just) meant\b/, /\b(then|later|but|again)\b[^.?!]{0,40}\b(goes? back to|says? (it|the same thing) again|repeats? (it|the claim)|brings? (it|the claim) back)\b/) },
  { id: 'think-05', reports: true, test: (t) => /\b(that'?s|that is) not what i (said|meant)\b|\bputs? words in my mouth\b|\b(twists?|twisted) (my|what i) (words|said)\b|\bmakes? it sound like i (said|think|want|meant)\b|\bacts? like i (said|think|want|meant)\b/.test(t) },
  { id: 'think-06', reports: true, test: (t) => /\b(told|tells|telling|says?|said) (me )?to calm down\b|\b(called|calls|calling|told|says?|said)\b[^.?!]{0,30}\b(too emotional|too sensitive|overreacting|hysterical|irrational|dramatic)\b|\bwho are you to (say|tell|judge|talk)\b|\bwon'?t (listen|hear) (to )?(me )?(because|unless|until)\b[^.?!]{0,30}\b(tone|calm|nicely)\b/.test(t) },
  { id: 'think-07', test: has(/\b(both sides|two sides)\b/, /\b(equal|equally|same weight|just as (valid|true|right)|fair to both)\b/) },
  { id: 'think-08', reports: true, test: (t) => /\bgish gallop\b|\b(so many|a (long )?list of|a dozen|dozens of|a lot of|a ton of|a bunch of) (points|claims|arguments|accusations)\b[^.?!]{0,60}\b(at once|all at once|can'?t answer|cannot answer|every time|one after another)\b|\bcan'?t (answer|keep up with) (all|every) (of )?(them|these|those|the points|the claims)\b/.test(t) },
  { id: 'think-09', reports: true, test: (t) => /\b(you'?re|you are|either you'?re) with (us|me) or against (us|me)\b|\bwith (us|me) or against (us|me)\b|\beither you (agree|support|are on)\b[^.?!]{0,60}\bor you(?:'re| are)\b|\bif you (don'?t|do not) (agree|support)\b[^.?!]{0,40}\b(you'?re|you are) (the enemy|against|part of the problem)\b|\ball or nothing\b/.test(t) },
  { id: 'think-10', test: has(/\b(set|hold|keep|state) (a |my |the )?(limit|boundary|line)\b/, /\b(without being|and (still )?stay|and still be|and (still )?remain) (mean|cold|harsh|kind|nice|myself)\b|\bstay(ing)? kind\b|\bstay(ing)? myself\b/) },
  // Requests, "have to", and staying with someone (draft rules, owner, 2026-12-18).
  { id: 'idea-08', reports: true, test: (t) => /\b(he|she|they|everyone|my \w+|i) (just )?(told|said|says|tell|say)\b[^.?!]{0,30}\b(at least|you should just|you could just|look on the bright side)\b|\b(he|she|they|everyone|my \w+) (just )?(keeps?|kept|tries|tried|wants?) (to )?(fix(ing)?|solv(e|ing))\b[^.?!]{0,20}\b(it|things|my problems?|everything|this)\b|\bi (just )?(want|wanted|need|needed) (him|her|them|someone|somebody|anyone) to (just )?(listen|hear me|be there)\b|\b(don'?t|do not|didn'?t) (want|need) (advice|to be fixed|solutions?)\b|\bi (don'?t|do not) know what to say to (her|him|them|my \w+)\b/.test(t) },
  { id: 'idea-04', test: (t) => has(/\bi (asked|told|begged) (him |her |them |my \w+ )?(nicely|politely)\b/, /\b(still|won'?t|will not|refuses?|refused|ignored|ignores?)\b/)(t) || has(/\bwhen i ask(ed)? (him|her|them|my \w+)\b/, /\b(said|says|say) no\b/)(t) },
  { id: 'idea-07', test: (t) => /\b(i|we) (had|have) no (other )?choice\b(?! of\b)/.test(t) || has(/\bi (have|had|got) to\b|\bi (must|should|ought to)\b/, /\b(always|every (day|time|week)|sick of|tired of|resent\w*|stuck|trapped|obligat\w+|everyone expects|nobody else|no (time|say)|hate (that|it|this))\b/)(t) },
  { id: 'idea-05', test: has(/\b(he|she|they|my [\w ]{1,20}?)(\s+(is|are)|'s|'re)\s+(a |an |such a |totally |so |just )?(narcissist|toxic|evil|psychopath|sociopath|monster)\b/) },
  { id: 'idea-01', test: has(/\bi (feel|felt) (so |really )?(ignored|used|rejected|abandoned|manipulated|disrespected|betrayed|unappreciated|taken for granted|attacked|judged|dismissed|unheard)\b/) },
  { id: 'idea-03', test: has(/\bi need (him|her|them|my \w+) to \w+/) },
  { id: 'idea-09', test: (t) => { const j = judgmentIn(t); return j.who === 'self' && !j.strong; } },
  { id: 'idea-02', test: (t) => judgmentIn(t).who === 'others' },
];

/** Every card whose phrase rule matches the latest message, in rule order (narrow first), without cards already shown or not built in. `userTexts` is every message the person has written, latest last. */
export function patternCardsFor(userTexts: string[], shown: string[], available: string[]): { id: string; because: string }[] {
  if (shown.length >= MAX_OFFERS) return [];
  const raw = userTexts.at(-1) ?? '';
  // No card about judging or patterns where the conversation shows control or fear, or where there are signs about eating, mood and the like.
  if (showsControlOrFear(userTexts) || wellbeingKind(raw)) return [];
  // Nor where the words are someone else's, except for the rules marked `reports`, which are about a move someone made on the person.
  const framed = isFramed(raw);
  const text = raw.toLowerCase().replace(/[‘’]/g, "'");
  return RULES.filter((r) => available.includes(r.id) && !shown.includes(r.id) && (!framed || r.reports) && r.test(text)).map((r) => ({ id: r.id, because: 'pattern' }));
}

/** The first card whose phrase rule matches, or null. */
export const patternCardFor = (userTexts: string[], shown: string[], available: string[]): { id: string; because: string } | null => patternCardsFor(userTexts, shown, available)[0] ?? null;
