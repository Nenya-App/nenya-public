// The guided sentence builder's observation blank (docs/coach-stretch-sentence-builder.md): a short, plain list of word shapes that
// often mean a judgment rather than what a camera would catch. It is a pointer, not a classifier: it never blocks, never grades,
// and a miss or a false alarm costs nothing. Authored fresh; it is not the safety word list and shares nothing with it.

export type CueKind = 'absolute' | 'should' | 'label' | 'motive';
export interface Cue {
  kind: CueKind;
  /** The words as the person wrote them. */
  word: string;
}

const LISTS: Record<CueKind, string[]> = {
  absolute: ['always', 'never', 'nobody', 'no one', 'everyone', 'everybody', 'every time', 'all the time', 'constantly'],
  should: ['should', "shouldn't", 'shouldn’t', 'shouldnt', 'ought to', 'supposed to', 'must'],
  label: ['lazy', 'selfish', 'rude', 'stupid', 'careless', 'irresponsible', 'inconsiderate', 'disrespectful', 'controlling', 'manipulative', 'arrogant', 'immature', 'ignorant', 'unreliable'],
  motive: ['on purpose', 'deliberately', 'doesn’t care', "doesn't care", "don't care", 'don’t care', 'trying to', 'wants to', 'just wants', 'out to'],
};

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PATTERNS = (Object.keys(LISTS) as CueKind[]).map((kind) => ({ kind, re: new RegExp(`(?<![\\p{L}\\p{N}_])(?:${LISTS[kind].map(escape).join('|')})(?![\\p{L}\\p{N}_])`, 'giu') }));

/** The judgment shapes in the text, each word once (first spelling kept), in the order written. */
export function judgmentCues(text: string): Cue[] {
  const found: { at: number; cue: Cue }[] = [];
  const seen = new Set<string>();
  for (const { kind, re } of PATTERNS) {
    for (const m of text.matchAll(re)) {
      const key = `${kind}:${m[0].toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      found.push({ at: m.index ?? 0, cue: { kind, word: m[0] } });
    }
  }
  return found.sort((a, b) => a.at - b.at).map((x) => x.cue);
}

/** One question for the blank, or null when nothing was noticed. It asks; it does not say the person is wrong. */
export function observationNudge(cues: Cue[]): string | null {
  if (cues.length === 0) return null;
  const words = cues.slice(0, 3).map((c) => `“${c.word.toLowerCase()}”`);
  const list = words.length === 1 ? words[0] : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
  return `${list} can be how it feels, and a camera might not catch it. Is there something that was seen or heard that could go here instead?`;
}
