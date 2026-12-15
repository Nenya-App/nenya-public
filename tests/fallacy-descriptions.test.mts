// The informal-fallacy descriptions for Stretch's selection by meaning (src/lib/fallacyDescriptions.ts): every informal fallacy on Wikipedia's "List of fallacies"
// (archived copy of 2026-12-02), roughly paraphrased, cited by archive.org address only. Not yet in the selector's TOPICS: that needs the invented evaluation messages first.
import { FALLACIES, FALLACY_SOURCES, FALLACY_LICENSE } from '../src/lib/fallacyDescriptions.ts';
import { TOPICS } from '../src/lib/moduleDescriptions.ts';
import { ok } from './helpers.mts';

const ids = FALLACIES.map((f) => f.id);
ok('there are 130 informal fallacies: every entry under the list\'s informal headings, the two repeated ones once, the unnamed group heading left out', FALLACIES.length === 130, String(FALLACIES.length));
ok('every id is unique, lower-case words joined by hyphens, and starts with "fallacy-"', new Set(ids).size === ids.length && ids.every((id) => /^fallacy-[a-z0-9]+(-[a-z0-9]+)*$/.test(id)), ids.filter((id) => !/^fallacy-[a-z0-9]+(-[a-z0-9]+)*$/.test(id)).join(','));
ok('no id is already a module or card topic', ids.every((id) => !TOPICS.some((t) => t.id === id)));
ok('every name is unique', new Set(FALLACIES.map((f) => f.name.toLowerCase())).size === FALLACIES.length);
ok('every entry is of kind "fallacy"', FALLACIES.every((f) => f.kind === 'fallacy'));
const oneSentence = (s: string) => s.trim().split(/\s+/).length <= 25 && (s.match(/[.!?](?:\s|$)/g) ?? []).length === 1 && /^The person /.test(s) && /\.$/.test(s);
ok('each description is one plain sentence of at most 25 words, starting "The person" like the other topics', FALLACIES.every((f) => oneSentence(f.description)), FALLACIES.filter((f) => !oneSentence(f.description)).map((f) => f.id).join(','));
ok('every source is one of the cited archive.org copies, and every cited copy is used', FALLACIES.every((f) => (Object.values(FALLACY_SOURCES) as string[]).includes(f.source)) && Object.values(FALLACY_SOURCES).every((u) => FALLACIES.some((f) => f.source === u)));
ok('every cited address is an archive.org copy of a Wikipedia page, never a live one', Object.values(FALLACY_SOURCES).every((u) => /^https:\/\/web\.archive\.org\/web\/\d{14}\/https:\/\/en\.wikipedia\.org\/wiki\//.test(u)));
ok('the license is stated', /CC BY-SA 4\.0/.test(FALLACY_LICENSE));
ok('"ignoring a common cause" cites the correlation article, where the list\'s link leads', FALLACIES.find((f) => f.id === 'fallacy-ignoring-a-common-cause')?.source === FALLACY_SOURCES.correlation);
ok('the thought-terminating cliché is among them', ids.includes('fallacy-thought-terminating-cliche'));
const sections = new Set(FALLACIES.map((f) => f.section));
ok('every section of the informal list is represented', ['informal', 'improper-premise', 'faulty-generalization', 'questionable-cause', 'statistical', 'relevance', 'red-herring'].every((s) => sections.has(s as never)));
