// The stock phrases Stretch notices itself, with no model (docs/coach-stretch-noticing-shortlist.md; list approved by the owner 2026-12-16). Nothing is sent anywhere.
// A phrase is left alone when the person is quoting someone, objecting to it or negating it. New wordings are missed.
const END = String.raw`(?=\s*(?:$|[.,;:!?)"']|i (?:guess|suppose)|though|so\b|and\b|but\b))`;
export const CLICHES: readonly string[] = [
  String.raw`(?:it is|it's|its) what it is`,
  'everything happens for a reason',
  String.raw`(?:that is|that's|thats) just how it is`,
  String.raw`(?:that is|that's|thats) just the way it is`,
  String.raw`(?:that is|that's|thats) life${END}`,
  String.raw`such is life${END}`,
  String.raw`c'est la vie`,
  String.raw`(?:what is|what's|whats) done is done`,
  'it was meant to be',
  'whatever will be,? will be',
  'it could (?:always )?be worse',
  '(?:no use|no point) crying over spil(?:t|led) milk',
  'boys will be boys',
  String.raw`(?:that is|that's|thats) just the way i am`,
  String.raw`you can(?:not|'t|t) fight city hall`,
  'agree to disagree',
  String.raw`haters (?:gonna|going to|will) hate`,
  String.raw`(?:don't|dont|do not) overthink it`,
  String.raw`(?:it is|it's|its|that is|that's) (?:all )?(?:part of )?god's plan`,
  'god works in mysterious ways',
];

const PHRASE = new RegExp(String.raw`\b(?:${CLICHES.join('|')})`, 'gi');
/** What comes just before, in the same sentence, when the words are someone else's, objected to or negated. */
const NOT_THEIRS = /\b(?:said|says|saying|told|tells|telling|hate[sd]?|hearing|sick of|can(?:'t|not) stand|annoy\w*|not|never|no longer|don't think|doesn't|isn't|refuse to)\b[^.!?]{0,40}$/i;

export function saysCliche(text: string): boolean {
  const t = text.normalize('NFKC').replace(/[‘’]/g, "'");
  return [...t.matchAll(PHRASE)].some((m) => !NOT_THEIRS.test(t.slice(0, m.index)));
}

/** Any of the stock phrases, whoever says it (the person, or someone they are describing): for the thinking card, which is about the move on either end. */
export function mentionsCliche(text: string): boolean {
  const t = text.normalize('NFKC').replace(/[‘’]/g, "'");
  return new RegExp(PHRASE.source, 'i').test(t);
}
