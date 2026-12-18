// The feelings and needs picker (owner, 2026-12-15): there from the first message, and each group's own name is a word that can be picked.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';
import { FEELINGS_MET, FEELINGS_UNMET, NEEDS, filterGroups, phraseFor, withHeadingWords } from '../src/lib/feelingsNeeds.ts';

for (const [name, groups] of [['feelings, met', FEELINGS_MET], ['feelings, not met', FEELINGS_UNMET], ['needs', NEEDS]] as const) {
  const shown = withHeadingWords(groups);
  ok(`${name}: every group starts with its own name as a word`, shown.length === groups.length && shown.every((g) => g.words[0] === g.family.toLowerCase()));
  ok(`${name}: no word appears twice in a group, and none is lost`, shown.every((g) => new Set(g.words).size === g.words.length && groups.find((x) => x.family === g.family)!.words.every((w) => g.words.includes(w))));
}
const angry = withHeadingWords(FEELINGS_UNMET).find((g) => g.family === 'Angry')!;
ok('the heading word can be found by typing it, and makes a sentence like any other', filterGroups([angry], 'angry')[0]?.words.includes('angry') === true && phraseFor('feeling', 'angry') === 'I might be feeling angry.');
ok('a need group name too', withHeadingWords(NEEDS).find((g) => g.family === 'Connection')!.words[0] === 'connection');

const panel = readFileSync(new URL('../src/coach/WordPanel.tsx', import.meta.url), 'utf8');
ok('the panel and the sentence builder show the heading words', ['FEELINGS_UNMET', 'FEELINGS_MET', 'NEEDS'].every((n) => panel.includes(`sorted(withHeadingWords(${n}))`) || panel.includes(`withHeadingWords(sorted(${n}))`)));
const demo = readFileSync(new URL('../src/coach/CoachDemo.tsx', import.meta.url), 'utf8');
ok('neither the word panel nor the sentence builder waits for the second turn', !/messages\.length >= 2 &&[^\n]*(stretchAvailable|WordPanel|SentenceBuilder)/.test(demo) && !/messages\.length >= 2 && \(\s*\n\s*<(WordPanel|SentenceBuilder)/.test(demo));
