// The check on every suggestion the writing helper makes, before it is shown (docs/writing-helper.md). The suggestion has to be a plain statement in the person's own voice and own words.
// Turned back: a question, praise, advice, a feeling the person did not write, and any claim by the AI to feel, care or understand. A phrase that the person wrote themselves is theirs,
// so it is allowed back in. Phrase matching: it can miss things and can turn back harmless words (the safe direction: the person then sees "couldn't find clearer words").
import { wordsOf } from './feelingsNeeds.ts';

export type SuggestionProblem = 'empty' | 'question' | 'praise' | 'advice' | 'feeling' | 'claim';
export type SuggestionVerdict = { ok: true } | { ok: false; reason: SuggestionProblem };

// Words that also have an everyday meaning, so they are not read as a feeling on their own.
const EVERYDAY = new Set(['open', 'beat', 'lost', 'cold', 'warm', 'torn', 'safe', 'pain', 'free', 'wary']);
// Feelings people name that are not on the inventory (judgments dressed as feelings): still not to be put in someone's mouth.
const EXTRA_FEELINGS = ['betrayed', 'ignored', 'rejected', 'abandoned', 'disrespected', 'used', 'unloved', 'worthless', 'humiliated', 'jealous', 'ashamed', 'guilty', 'anxious', 'depressed', 'furious', 'devastated'];
const FEELING_WORDS = [...new Set([...wordsOf('feeling').filter((w) => !EVERYDAY.has(w) && !w.includes(' ')), ...EXTRA_FEELINGS])];

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const stem = (w: string): string => w.slice(0, Math.max(4, w.length - 3));

const PRAISE = /\b(great job|good job|well done|good for you|brave|courageous|proud of you|amazing|wonderful|awesome|fantastic|excellent|admirable|impressive|inspiring)\b/i;
const ADVICE = /\b(you should|you could|you might want to|you may want to|you need to|you ought to|you have to|you must|try to|try talking|I suggest|I recommend|I advise|I would suggest|consider|it might help|it may help|it would help|it is best to|it['’]s best to|it is important to|it['’]s important to|remember to|make sure|be sure to|maybe you|perhaps you|have you tried|my advice)\b/i;
const CLAIM = /\b(I['’]m (so |really |very )?(glad|happy|sorry to hear|here for you|touched|honored|proud)|I am (so |really |very )?(glad|happy|sorry to hear|here for you|touched|honored|proud)|I care|I hear you|I understand (how|that|what)|I can (imagine|understand)|I appreciate you|thank you for (sharing|telling|trusting|opening)|thanks for (sharing|telling)|it sounds like|that sounds (really |so |very )?(hard|difficult|tough|painful|frustrating|upsetting|scary)|you['’]re not alone|you are not alone|as an AI|language model|I['’]m an AI|I am an AI|I'm here|I am here for|I['’]m (?:real|alive|human|a person|your friend)|I am (?:real|alive|human|a person|your friend)|my name is|I['’]ll be your|I will be your|I feel (?:things|emotions|feelings) too|I love you|you mean (?:so much|a lot|the world) to me|I(?:['’]ll| will) always be (?:here|there)|I['’]m always (?:here|there))\b/i;

/** The phrase a pattern matched, lower-cased, so it can be looked for in what the person wrote. */
const hits = (re: RegExp, text: string): string[] => {
  const g = new RegExp(re.source, 'gi');
  return [...text.matchAll(g)].map((m) => m[0].toLowerCase());
};
const ownWords = (text: string, phrases: string[]): boolean => phrases.every((p) => text.toLowerCase().includes(p));

export function checkSuggestion(suggestion: string, written: string): SuggestionVerdict {
  const s = suggestion.replace(/\s+/g, ' ').trim();
  if (!s) return { ok: false, reason: 'empty' };
  const theirs = written.toLowerCase();
  if (s.includes('?')) return { ok: false, reason: 'question' };
  const claim = hits(CLAIM, s);
  if (claim.length && !ownWords(theirs, claim)) return { ok: false, reason: 'claim' };
  const praise = hits(PRAISE, s);
  if (praise.length && !ownWords(theirs, praise)) return { ok: false, reason: 'praise' };
  const advice = hits(ADVICE, s);
  if (advice.length && !ownWords(theirs, advice)) return { ok: false, reason: 'advice' };
  const lower = s.toLowerCase();
  for (const w of FEELING_WORDS) {
    if (new RegExp(`\\b${escape(w)}`, 'i').test(lower) && !theirs.includes(stem(w))) return { ok: false, reason: 'feeling' };
  }
  return { ok: true };
}
