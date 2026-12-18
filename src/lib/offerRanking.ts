// Which cards to offer under ONE reply, when more than one is a candidate (owner, 2026-12-18: up to 10 offers in a conversation, at most 2 under a reply).
// A card can be a candidate for up to three reasons: the site's word list or history phrases ('list'), a phrase rule for the pattern ('phrase', src/lib/cardTriggers.ts), or the
// coach's own model naming the pattern in Stretch ('model', src/lib/stretchStance.ts). A card two reasons agree on goes first, then a list match, then a phrase match, then a
// model-only match. Nothing here reads the message: it only orders what the rules above already decided.
import { MAX_OFFERS, MAX_OFFERS_PER_TURN } from './learningOffer.ts';

export type OfferSource = 'list' | 'phrase' | 'model';
export interface OfferCandidate { id: string; source: OfferSource; because: string }
export interface RankedOffer { id: string; because: string; agreed: boolean }

const PRIORITY: Record<OfferSource, number> = { list: 0, phrase: 1, model: 2 };

/** The thinking cards (src/lib/cardTriggers.ts) and the Stretch fallacy each one is about. A card with no entry has no matching fallacy in the list. */
export const FALLACY_FOR_THINKING_CARD: Record<string, string> = {
  'think-01': 'fallacy-thought-terminating-cliche',
  'think-02': 'fallacy-tu-quoque',
  'think-04': 'fallacy-motte-and-bailey',
  'think-05': 'fallacy-straw-man',
  'think-06': 'fallacy-tone-policing',
  'think-09': 'fallacy-false-dilemma',
};

/** The best cards to offer now: not already shown, at most MAX_OFFERS_PER_TURN, and never past MAX_OFFERS in the conversation. `candidates` are in the order the rules found them. */
export function rankOffers(candidates: OfferCandidate[], shown: string[]): RankedOffer[] {
  const room = Math.min(MAX_OFFERS_PER_TURN, MAX_OFFERS - shown.length);
  if (room <= 0) return [];
  const byId = new Map<string, { first: number; sources: Set<OfferSource>; best: OfferCandidate }>();
  candidates.forEach((c, i) => {
    if (shown.includes(c.id)) return;
    const e = byId.get(c.id);
    if (!e) byId.set(c.id, { first: i, sources: new Set([c.source]), best: c });
    else { e.sources.add(c.source); if (PRIORITY[c.source] < PRIORITY[e.best.source]) e.best = c; }
  });
  return [...byId.entries()]
    .sort(([, a], [, b]) => (b.sources.size - a.sources.size) || (PRIORITY[a.best.source] - PRIORITY[b.best.source]) || (a.first - b.first))
    .slice(0, room)
    .map(([id, e]) => ({ id, because: e.best.because, agreed: e.sources.size > 1 }));
}
