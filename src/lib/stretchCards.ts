// Stretch's cards (docs/coach-stretch-scope.md, owner's direction of 2026-12-07/08): one learning card per informal fallacy (src/lib/fallacyDescriptions.ts), in the series
// "fallacies". A card's id says its section ("finf-01" is the first informal fallacy), so it fits the learning-card id shape; the coach turns the selector's fallacy id
// into a card id with cardIdForFallacy. The card TEXT is drafted in the owner's private folder (never in this repository until approved) and written into card files by
// scripts/build-stretch-card-drafts.mts using fallacyCardMarkdown below. Each card cites the archive.org copy of the Wikipedia page its definition comes from (CC BY-SA 4.0).
import { FALLACIES, FALLACY_SOURCES, type Fallacy, type FallacySection } from './fallacyDescriptions.ts';

/** The id prefix for each section of the list. */
export const FALLACY_CARD_PREFIX: Record<FallacySection, string> = {
  informal: 'finf',
  'improper-premise': 'fprem',
  'faulty-generalization': 'fgen',
  'questionable-cause': 'fcause',
  statistical: 'fstat',
  relevance: 'frel',
  'red-herring': 'fherr',
};

const BY_FALLACY = new Map<string, string>();
const BY_CARD = new Map<string, string>();
{
  const n: Partial<Record<FallacySection, number>> = {};
  for (const f of FALLACIES) {
    n[f.section] = (n[f.section] ?? 0) + 1;
    const id = `${FALLACY_CARD_PREFIX[f.section]}-${String(n[f.section]).padStart(2, '0')}`;
    BY_FALLACY.set(f.id, id);
    BY_CARD.set(id, f.id);
  }
}

/** The card id for a fallacy id from the selector, or null. Stable as long as the order of FALLACIES is: new entries go at the end of their section. */
export const cardIdForFallacy = (fallacyId: string): string | null => BY_FALLACY.get(fallacyId) ?? null;
/** The fallacy id for a card id, or null for any other card. */
export const fallacyForCard = (cardId: string): string | null => BY_CARD.get(cardId) ?? null;
export const isFallacyCard = (cardId: string): boolean => BY_CARD.has(cardId);

/** The credit line every fallacy card carries. */
export function fallacyCardWhere(f: Fallacy): string {
  const page = f.source === FALLACY_SOURCES.correlation ? '"Correlation does not imply causation"' : '"List of fallacies"';
  return `Wikipedia, ${page}, archived copy. Paraphrased and adapted under CC BY-SA 4.0.`;
}
export const FALLACY_CARD_LICENSE = 'CC BY-SA 4.0';

/** The drafted text of one card: the key idea (the paraphrased definition, one sentence), the plain-words body (40 to 80 words) and the invitation ("something to try"). */
/** `title` replaces the list's name only where the name itself breaks a card rule ("p-hacking" holds a banned word; the card uses its other name, data dredging). */
export interface FallacyCardDraft { key: string; body: string; tryIt: string; more?: string; title?: string }

/** One card file (the learning-card Markdown shape), marked draft-v1 for the owner's approval. */
export function fallacyCardMarkdown(f: Fallacy, d: FallacyCardDraft): string {
  const id = cardIdForFallacy(f.id);
  if (!id) throw new Error(`no card id for ${f.id}`);
  const order = Number(id.slice(-2));
  return `---
id: ${id}
series: fallacies
type: card
order: ${order}
fallacy: ${f.id}
shown-when: Stretch, when the selector reads this pattern in the person's message
title: ${d.title?.trim() || f.name}
content-note: none
sources:
  - person-or-org: Wikipedia contributors
    work: ${f.source === FALLACY_SOURCES.correlation ? 'Correlation does not imply causation' : 'List of fallacies'}
    url: ${f.source}
    how-used: definition paraphrased
    license: ${FALLACY_CARD_LICENSE}
status: draft-v1
reviewers:
  - owner: pending (Claude drafted the plain words and the invitation, 2026-12-08)
---
## Key idea
${d.key.trim()}

## In plain words
${d.body.trim()}

## Something to try
${d.tryIt.trim()}

## Where this comes from
${fallacyCardWhere(f)}

## Read more
${(d.more ?? '').trim()}
`;
}
