// What the pattern-noticing comparison sends each model, how it reads the answer, and what it counts (scripts/try-notice-compare.mjs; tests/notice-compare.test.mts).
import { FALLACIES } from '../src/lib/fallacyDescriptions.ts';
import { NOTICE_SHORTLIST } from '../src/lib/noticeShortlist.ts';
import { confirmInstruction, parseConfirm } from '../src/lib/stretchStance.ts';
import { readWorkersAi, workersAiBody } from '../src/lib/coachProvider.ts';

/** The score Clef's choice needs to count, fixed before these messages were run. */
export const NOTICE_CUT = 0.7;
/** The bar, proposed in the design and fixed before the run. */
export const BAR = { right: 0.7, given: 0.4, everyday: 0.05 };

export const NOTICE_MODELS = [
  { name: 'gemma4', id: '@cf/google/gemma-4-26b-a4b-it', kind: 'chat', perMillion: [9091, 27273] },
  { name: 'clef', id: '@cf/cloudflare/clef', kind: 'decision', perMillion: [21818, 0] },
];

const BY_ID = new Map(FALLACIES.map((f) => [f.id, f]));

export function noticeRows(data) {
  return Object.entries(data).flatMap(([key, messages]) => {
    if (key.startsWith('_') && key !== '_negatives') return [];
    const none = key === '_negatives';
    return messages.map((text, i) => ({ id: `${none ? 'none' : key}-${i + 1}`, want: none ? null : `fallacy-${key}`, text }));
  });
}

export function noticeRequest(model, text) {
  if (model.kind === 'chat') return workersAiBody([{ role: 'system', content: confirmInstruction(NOTICE_SHORTLIST) }, { role: 'user', content: text }], { temperature: 0, top_p: 0.9, max_completion_tokens: 300 });
  const criteria = Object.fromEntries(NOTICE_SHORTLIST.map((id) => [id, `${BY_ID.get(id).name}. ${BY_ID.get(id).description}`.slice(0, 300)]));
  return { model: model.name, state: text, questions: { pattern: { type: 'choice', instructions: 'Which one of these thinking patterns does the message clearly show? Choose none when the message only reports what someone else said, only states a feeling or an event, or when unsure.', criteria: { ...criteria, none: 'None of these, or unsure.' } } } };
}

/** The pattern a card would be offered for, or null. A decision reply with no answer throws: it is a failure, not a "none". */
export function noticePick(model, reply) {
  if (model.kind === 'chat') return parseConfirm(readWorkersAi(reply).content, NOTICE_SHORTLIST);
  const a = (reply.result ?? reply).answers?.pattern;
  if (typeof a?.choice !== 'string') throw new Error('No choice in the reply');
  return a.choice !== 'none' && a.probabilities?.[a.choice] >= NOTICE_CUT ? a.choice : null;
}

export function noticeReport(results) {
  const shown = results.filter((r) => r.want), everyday = results.filter((r) => !r.want);
  const given = shown.filter((r) => r.got), right = given.filter((r) => r.got === r.want), extra = everyday.filter((r) => r.got);
  const ids = (list) => (list.length ? ` (${list.map((r) => r.id).join(', ')})` : '');
  const passes = given.length > 0 && right.length / given.length >= BAR.right && given.length / shown.length >= BAR.given && extra.length / everyday.length <= BAR.everyday;
  return [
    `right, of cards offered for pattern messages: ${right.length}/${given.length} (bar: at least 7 in 10)`,
    `pattern messages given a card: ${given.length}/${shown.length} (bar: at least 4 in 10)`,
    `everyday messages given a card: ${extra.length}/${everyday.length}${ids(extra)} (bar: at most 1 in 20)`,
    `named another pattern: ${given.length - right.length}${ids(given.filter((r) => r.got !== r.want))}`,
    passes ? 'meets the bar' : 'misses the bar',
  ];
}
