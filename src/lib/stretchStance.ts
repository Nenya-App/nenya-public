// The Stretch stance's server-side rules (docs/coach-stretch-scope.md). Its wording is STRETCH_LAYER in src/lib/stances.ts; this file decides when it softens to Reflect,
// how a noticed pattern is confirmed by the coach's own model, and when that becomes a card offer. Everything here runs before or beside the model, never inside it.
import type { SensitiveTopic } from './sensitiveTopics.ts';
import { FALLACIES } from './fallacyDescriptions.ts';
import { cardIdForFallacy } from './stretchCards.ts';
import { MAX_OFFERS } from './learningOffer.ts';

/** The one line the page shows when the site has set Stretch aside for a reply (builder's wording, scope doc "When Stretch softens"). */
export const STRETCH_SET_ASIDE = 'The site has set Stretch aside for this reply, so this one only listens and reflects.';

/** Lighter situations, where the person is asked "Soften?" first: health fears, exhaustion or overwhelm, a worry or low-mood sign. */
const ASK_TOPICS: ReadonlySet<SensitiveTopic> = new Set(['health', 'overwhelm']);
const ASK_SIGNS: ReadonlySet<string> = new Set(['worry', 'mood']);

/**
 * Whether Stretch softens to Reflect for this reply: 'always' (no question; a "no" from the page cannot override it), 'ask' (the person chooses first), or 'none'.
 * `topics` must already have everyday self-judgment taken out (withoutOrdinarySelfBlame), so a "self-blame" topic here means the stronger words.
 */
export function stretchSoftening(o: { flagged?: boolean; signKind?: string | null; topics?: SensitiveTopic[]; strongSelf?: boolean; body?: boolean; hostile?: boolean; standing?: boolean; controlled?: boolean }): 'none' | 'ask' | 'always' {
  const topics = o.topics ?? [];
  if (o.flagged || o.strongSelf || o.body || o.hostile || o.standing || o.controlled) return 'always';
  if (topics.some((t) => !ASK_TOPICS.has(t))) return 'always';
  if (o.signKind && !ASK_SIGNS.has(o.signKind)) return 'always';
  if (topics.length || (o.signKind && ASK_SIGNS.has(o.signKind))) return 'ask';
  return 'none';
}

/** Food, eating, weight or body talk ("I'm so ugly"), with or without an eating sign: Stretch always softens. */
const BODY = /\b(?:(?:i'?m|i am|i feel|i look|feel|look)\s+(?:so\s+|really\s+|too\s+)?(?:ugly|fat|gross|disgusting|hideous|huge)|(?:hate|loathe)\s+(?:my|how my)\s+(?:body|face|thighs|stomach|belly|arms|legs|skin|looks?)|(?:my|these)\s+(?:body|thighs|stomach|belly|arms|legs|face)\s+(?:is|are|looks?)\s+(?:so\s+)?(?:disgusting|gross|ugly|huge|fat|awful)|lose\s+(?:some\s+)?weight|gain(?:ed)?\s+(?:so\s+much\s+)?weight|ate\s+(?:way\s+)?too\s+much|binge\w*|calories|my\s+weight|look\s+fat)\b/i;
export const bodyTalk = (text: string): boolean => BODY.test(text.replace(/[‘’]/g, "'"));

const BY_ID = new Map(FALLACIES.map((f) => [f.id, f]));
/** Every pattern the coach's model may name (owner's choice of 2026-12-08: it picks from all of them). */
export const ALL_FALLACY_IDS: readonly string[] = FALLACIES.map((f) => f.id);

/** The instruction for the confirm call: the coach's own model reads the latest message and names one listed pattern or none. */
export function confirmInstruction(candidates: readonly string[]): string {
  const lines = candidates.map((id) => BY_ID.get(id)).filter((f): f is NonNullable<typeof f> => !!f).map((f) => `${f.id}: ${f.name}. ${f.description}`);
  return [
    'You read one message someone wrote and decide whether it clearly shows one of the thinking patterns below. Each is written as what "the person" does.',
    lines.join('\n'),
    'Answer with only the id of the one pattern the message clearly shows, or with only the word none. Answer none when the message only reports what someone else said, only states a feeling or an event, or when you are unsure. Write nothing else.',
  ].join('\n\n');
}

/** The model's answer: one of the candidates, or null (none, unclear, or more than one). */
export function parseConfirm(reply: string, candidates: readonly string[]): string | null {
  const found = [...new Set(reply.match(/fallacy-[a-z-]+[a-z]/g) ?? [])];
  return found.length === 1 && candidates.includes(found[0]) ? found[0] : null;
}

/** The card to offer for a confirmed pattern, under the same limits as every card offer (src/lib/learningOffer.ts): never flagged, at most two, never repeated, only cards that exist. */
export function stretchOffer(o: { fallacy: string | null; shown: string[]; available: string[]; flagged: boolean }): { id: string } | null {
  if (!o.fallacy || o.flagged || o.shown.length >= MAX_OFFERS) return null;
  const id = cardIdForFallacy(o.fallacy);
  return id && o.available.includes(id) && !o.shown.includes(id) ? { id } : null;
}

/** "Push me on this" asks for a challenge: it is taken out before the conversation is read for harm, where "push me" would count. */
export const withoutChallengeAsk = (text: string): string => text.replace(/\bpush me(?=\s+(?:on (?:this|that|it)|harder|a (?:bit|little))\b)/gi, 'challenge me');

/** The person asks to be challenged ("push me", "challenge that thought"): in Learn, the reply then comes with an offer to switch to Stretch, which they may ignore. */
const CHALLENGE = /\b(?:push me(?! around)(?:\s+(?:on|harder|a bit|a little))?|challenge (?:me|that|this|my)\b(?! to)|be harder on (?:me|my)|question my (?:thinking|thoughts?|reasoning)|poke holes in|call me on (?:it|this|that))/i;
export const asksForChallenge = (text: string): boolean => {
  const t = text.replace(/[‘’]/g, "'");
  return CHALLENGE.test(t) && !/\b(?:stop|don'?t|do not|quit)\s+(?:pushing|challenging)\b/i.test(t);
};
