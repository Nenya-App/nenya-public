// Stretch's cards (docs/coach-stretch-scope.md, owner's direction of 2026-12-07/08): one card per informal fallacy, in the learning-card shape, in a series of its own.
// The card text is drafted in the owner's private folder and reaches a dev site only as a draft (COACH_CARD_DRAFTS); approved cards are built in by the usual script.
import { FALLACIES, FALLACY_SOURCES } from '../src/lib/fallacyDescriptions.ts';
import { SERIES, cardProblems, parseCard, type LearningCard } from '../src/lib/learningCards.ts';
import { FALLACY_CARD_PREFIX, cardIdForFallacy, fallacyForCard, fallacyCardWhere, fallacyCardMarkdown } from '../src/lib/stretchCards.ts';
import { ok } from './helpers.mts';

ok('the learning cards have a "fallacies" series', (SERIES as readonly string[]).includes('fallacies'));
const ids = FALLACIES.map((f) => cardIdForFallacy(f.id));
ok('every fallacy has a card id', ids.every((x): x is string => typeof x === 'string'));
ok('card ids are unique', new Set(ids).size === FALLACIES.length);
ok('card ids have the learning-card shape (letters, a hyphen, two digits)', ids.every((x) => /^[a-z]+-\d\d$/.test(String(x))), ids.filter((x) => !/^[a-z]+-\d\d$/.test(String(x))).join(','));
ok('the prefix says the section', FALLACIES.every((f) => String(cardIdForFallacy(f.id)).startsWith(`${FALLACY_CARD_PREFIX[f.section]}-`)));
ok('no prefix is one the other series use', Object.values(FALLACY_CARD_PREFIX).every((p) => !['prop', 'dehum', 'conn', 'ai', 'hist', 'idea', 'think'].includes(p)));
ok('the way back from a card to its fallacy', FALLACIES.every((f) => fallacyForCard(String(cardIdForFallacy(f.id))) === f.id) && fallacyForCard('conn-01') === null && cardIdForFallacy('fallacy-nope') === null);
ok('pinned: the first informal fallacy, and the thought-terminating cliché (the list puts it under faulty generalizations)', cardIdForFallacy('fallacy-incredulity') === 'finf-01' && cardIdForFallacy('fallacy-thought-terminating-cliche') === 'fgen-12');

// A card written from a draft passes the same rules as any learning card.
const f = FALLACIES[0];
const md = fallacyCardMarkdown(f, {
  key: 'Argument from incredulity treats "I cannot picture it" as "it is false".',
  body: 'It sounds like a conclusion, but it is a report about what someone can imagine right now. Not being able to picture how something works says more about the edge of what we know than about the thing itself. In a hard moment it can show up as "I cannot imagine this getting better", which is a feeling about now.',
  tryIt: 'When you notice "I cannot imagine it", try adding "yet" and see what changes.',
});
const parsed = parseCard(md);
ok('a draft card parses', !!parsed && parsed.card.id === cardIdForFallacy(f.id) && parsed.card.series === 'fallacies' && parsed.status === 'draft-v1', JSON.stringify(parsed?.problems));
ok('it passes the card rules', !!parsed && parsed.problems.length === 0, parsed?.problems.join('; '));
ok('it cites the archive.org copy and the license', !!parsed && parsed.card.url === FALLACY_SOURCES.list && /CC BY-SA 4\.0/.test(parsed.card.license) && /Wikipedia/.test(parsed.card.where) && parsed.card.where === fallacyCardWhere(f));
ok('the title is the fallacy\'s name', !!parsed && parsed.card.title === f.name);
const bad: LearningCard = { ...(parsed as { card: LearningCard }).card, url: 'https://en.wikipedia.org/wiki/List_of_fallacies' };
ok('a fallacy card that links to live Wikipedia is refused', cardProblems(bad).some((p) => /archive/.test(p)));

// A drafted title replaces the list's name only where the name breaks a card rule ("p-hacking" holds the banned word "hack").
const titled = parseCard(fallacyCardMarkdown(f, {
  key: 'Argument from incredulity treats "I cannot picture it" as "it is false".',
  body: 'It sounds like a conclusion, but it is a report about what someone can imagine right now. Not being able to picture how something works says more about the edge of what we know than about the thing itself. In a hard moment it can show up as "I cannot imagine this getting better", which is a feeling about now.',
  tryIt: 'When you notice "I cannot imagine it", try adding "yet" and see what changes.',
  title: 'Another name',
}));
ok('a drafted title replaces the name', !!titled && titled.card.title === 'Another name');
