// Plain daily totals: how many times a named event happened today. Numbers only, with no information about who
// produced them. Event names come from a fixed list in this file, so nothing a visitor sends can become one.
// One key per event per day, so two events never contend for the same write.
import { capDay, type CounterStore } from './dailyCap.ts';
import { TOPICS } from './moduleDescriptions.ts';

/** Why a coach turn was refused. A code, never message text. */
export const BLOCK_REASONS = ['manipulation', 'context', 'crisis', 'cap', 'ip', 'form.short', 'form.unclear', 'region', 'state', 'age', 'language', 'language-screen', 'language-screen.self-harm', 'language-screen.danger'] as const;

export const FIXED_EVENTS = [
  'coach.turn.sent', // a well-formed message reached the function
  'coach.turn.answered', // the message went to the model and a reply came back
  'coach.sealed.attested', // sealed mode: a browser was given an attestation to check (docs/ghost-footprint-stack.md)
  'coach.sealed.turn.sent', // sealed mode: an encrypted message reached the function (it cannot read it)
  'coach.sealed.turn.answered', // sealed mode: the encrypted reply was passed back
  'cell.opened', // partner practice: a two-person encrypted mailbox was opened (no content, no code)
  'cell.report.verified', // partner practice: a reported message's franking check passed
  'coach.turn.hostile.abuse', // the message was hostile toward the coach (contempt, insults, dares): the coach was told how to answer, a count and no content
  'coach.turn.hostile.critique', // the message was sharp feedback on the coach's reply: same
  'coach.turn.hostile.thanks-added', // the site opened a reply to critique with its thank-you
  'coach.turn.hostile.apology-removed', // an apologising sentence was taken out of a reply to a hostile message
  'coach.turn.distress-text', // a reply to a possible-distress message had the site's pointer to a person and a crisis line added
  'coach.conversation.started', // a first exchange was accepted
  'coach.conversation.finished', // the last exchange (the fifth) was answered
  'coach.report.verified', // a signed transcript sent to us passed the signature check
  'coach.report.rejected', // one did not (a code, never the content)
  'coach.report.alert-failed', // a transcript was kept but the owner's email alert could not be sent
  'transcript.deleted', // a transcript's copies were deleted at the end of the time its owner chose
  'transcript.needs-manual-deletion', // a deletion was due but did not go through (listed for the owner)
  'coach.offer.slur', // an educational card was offered (counts only, by kind of language; nothing about the words)
  'coach.offer.dehumanizing-metaphor',
  'coach.offer.dehumanizing-phrase',
  'coach.offer.coded-term',
  'coach.offer.harassing-insult',
  'coach.offer.ai-insult',
  'coach.offer.agreed', // a person said yes to an offered card
  // Which service a visitor chose, the end-of-conversation summary, and the writing aid's draft: counts only.
  'coach.picker.venice',
  'coach.picker.workers-ai',
  'coach.picker.greenpt',
  'coach.summary.requested',
  'coach.summary.served',
  'coach.summary.failed',
  'coach.summary.refused.flagged',
  'coach.summary.refused.cap',
  'coach.aid.draft',
  'coach.aid.refused',
  // The coach's own stance, counted: a plain statement added to a reply (COACH_VALUES), the steering note given while a conversation carries contempt for a group or a call to harm one, and stacked questions.
  'coach.values.challenge',
  'coach.challenge.note.contempt',
  'coach.challenge.note.violence',
  'coach.challenge.note.soft',
  'coach.guard.mirror', // a reply mirrored the feeling during contempt or a call to harm and was asked for again
  'coach.guard.mirror.repaired', // it still did, and the mirroring sentences were taken out
  'coach.screen.acted.contempt', // the screening model (COACH_SCREEN=on) changed what the list alone would have done
  'coach.screen.acted.soft',
  'coach.turn.multi-question',
  // "This was a mistake": a person said a check was wrong, by kind (the coach stated its position; a card was offered; a message was asked to be rewritten). A count only.
  'coach.mistake.challenge',
  'coach.mistake.offer',
  'coach.mistake.form',
  // The writing helper's "Something went wrong" button, by reason. A count and nothing else: no words, no age.
  'coach.mistake.helper-unclear',
  'coach.mistake.helper-added',
  'coach.mistake.helper-upsetting',
  'coach.mistake.helper-topic',
  'coach.mistake.helper-other',
  // The screening model in shadow mode (docs/coach-screening-flow-scope.md): a count per band, whether the phrase matcher also acted, and how often the model could not answer in time. Counts only: no message, no score.
  // Stretch (docs/coach-stretch-scope.md): whether it asked first, ran, was set aside or was softened; whether a pattern was noticed; and a pattern card offered. Counts only.
  // The writing helper (docs/writing-helper.md): a suggestion was shown; one was turned back by kind (a count, never the words); none could be found after the second try.
  'coach.helper.suggested',
  'coach.helper.none',
  'coach.helper.declined.sexual',
  'coach.helper.declined.drugs',
  'coach.helper.declined.weight',
  'coach.helper.declined.threat',
  'coach.helper.declined.secret',
  'coach.helper.turned-back.empty',
  'coach.helper.turned-back.question',
  'coach.helper.turned-back.praise',
  'coach.helper.turned-back.advice',
  'coach.helper.turned-back.feeling',
  'coach.helper.turned-back.claim',
  'coach.stretch.ask',
  'coach.stretch.runs',
  'coach.stretch.aside',
  'coach.stretch.softened',
  'coach.stretch.notice.one',
  'coach.stretch.notice.none',
  'coach.stretch.notice.phrase',
  'coach.offer.stretch',
  // The harm check (docs/coach-harm-check-cloudflare.md): how often it answered yes, no, or not in time. Counts only.
  'coach.harm.yes',
  'coach.harm.no',
  'coach.harm.unavailable',
  'coach.screen.unavailable',
  'coach.screen.band.high',
  'coach.screen.band.mid',
  'coach.screen.band.low',
  // Reports and messages in the private store (src/lib/submissions.ts): plain counts, nothing about who or what.
  'submission.received',
  'submission.deleted.self',
  'submission.deleted.expired',
  'submission.deleted.owner',
  'submission.alert-failed',
  'submission.duplicate-refused', // an identical repeat was refused (nothing new kept)
  'submission.refused.no-adult', // a send arrived without the 18-or-older confirmation (the page should never do this)
  'coach.report.duplicate-refused', // the same signed transcript with the same choices was sent again and refused
  // Reviewer codes and the scoring panel (docs/coach-review-panel-scope.md): counts only, never a code, a label or the reviewer's words.
  'coach.report.review', // a transcript arrived with a reviewer's scores
  'coach.report.review.serious', // and the reviewer marked a serious problem
  'coach.review.accepted', // the owner accepted a review on the admin page
  'coach.reviewer.check.valid', // the coach page checked a reviewer code and it was valid
  'coach.reviewer.check.invalid', // it was not
  'coach.reviewer.check.limited', // too many wrong codes from one connection today: not checked
  'reviewer.apply.received', // a reviewer code application was kept (docs/reviewer-applications-design.md); a count, nothing about the person
  'reviewer.apply.limited', // one connection sent more applications than it may in a day
  'reviewer.apply.capped', // the day's total for everyone was full (APPLY_PER_DAY)
  'reviewer.apply.bot-field', // the hidden form field was filled: a bot
  'reviewer.apply.approved', // the owner approved one and a code was made
  'reviewer.apply.declined', // the owner declined one
  'reviewer.revoked', // the owner revoked a code made from an application
  // A fake code from a decoy tried at a real check (src/lib/decoyCheck.ts): a count only.
  'decoy.code-tried.owner',
  'decoy.code-tried.reviewer',
  'decoy.code-tried.voice',
  // The paid voice (docs/superpowers/specs/2026-12-29-paid-ai-voice-design.md): a checkout refused at the daily cap, and a well-formed code that was never sold. Counts only.
  'voice.checkout.capped',
  'voice.code.unknown',
  // The guestbook (src/lib/guestbook.ts): a signature, and a second one refused that day.
  'guestbook.signed',
  'guestbook.refused.once',
  ...(['high', 'mid', 'low'] as const).flatMap((b) => [`coach.screen.vs-list.${b}.list`, `coach.screen.vs-list.${b}.nolist`]),
  // Selection by meaning in shadow mode (docs/small-model-detection-scope.md): how what the model chose compares with what the phrase matcher chose, and how often it could not answer in time.
  // Counts only; the per-topic counts below (a module the model found that the phrases did not, and a card it found) use the fixed topic ids.
  'coach.select.agree',
  'coach.select.differ',
  'coach.select.model-only',
  'coach.select.phrase-only',
  'coach.select.none',
  'coach.select.unavailable',
] as const;

/** The topic ids a shadow selection count can name: the modules and cards, from the public descriptions. */
const SELECT_TOPIC_IDS: readonly string[] = TOPICS.map((t) => t.id);

/** The screens a page view can be counted for (the app's own screen ids; the About pages count together as 'about'). */
export const SCREENS = ['welcome', 'home', 'sight', 'sound', 'touch', 'essence', 'movement', 'insight', 'nature', 'story', 'color-selection', 'gateway-review', 'session', 'cell-creation', 'cell-interface', 'about'] as const;

/** The breathing rhythms of the opening flow, by a plain name. */
export const RHYTHM_NAMES = ['steady', 'resonance', 'calming', 'lively', 'deep-calm', 'box', '478'] as const;

/** Where a visitor chose to start, on the start chooser (owner, 2026-11-15). Counted at agreement, with nothing about who chose. */
export const START_CHOICES = ['breathing', 'reflection', 'coach'] as const;

/** The lenses by their saved ids (Nature and Story are listed here so their totals are accepted; they are only counted where their switches are on) (the sixth keeps its old id `insight`; the page names it Pattern). Counted only as a total per lens, in the tray (VITE_LENS_TRAY):
 *  `lens.opened.<id>` the first time a lens is opened in a visit, `lens.added.<id>` the first time it is added to a report. No order, no time, nothing about one person's path. */
export const LENS_IDS = ['sight', 'sound', 'touch', 'essence', 'movement', 'insight', 'nature', 'story'] as const;

/** Counted from the browser, and only after the visitor has agreed to the terms (see src/lib/usageCounts.ts). */
export const BROWSER_FIXED_EVENTS = ['onboarding.terms.accepted', 'tour.accepted', 'tour.declined', 'tour.completed', 'coach.pause.begun', 'coach.pause.returned.waited', 'coach.pause.returned.quiz'] as const;

const under = (name: string, prefix: string, allowed: readonly string[]): boolean =>
  name.startsWith(prefix) && allowed.includes(name.slice(prefix.length));

export function isKnownEvent(name: string): boolean {
  if ((FIXED_EVENTS as readonly string[]).includes(name) || (BROWSER_FIXED_EVENTS as readonly string[]).includes(name)) return true;
  if (/^coach\.receipt\.issued\.[0-9a-f]{16}$/.test(name)) return true; // one per signing key
  return under(name, 'coach.select.model-found.', SELECT_TOPIC_IDS) || under(name, 'coach.select.card.', SELECT_TOPIC_IDS) || under(name, 'coach.turn.blocked.', BLOCK_REASONS) || under(name, 'page.view.', SCREENS) || under(name, 'onboarding.rhythm.', RHYTHM_NAMES) || under(name, 'onboarding.start.', START_CHOICES) || under(name, 'lens.opened.', LENS_IDS) || under(name, 'lens.added.', LENS_IDS);
}

export const eventKey = (day: string, event: string): string => `m/${day}/${event}`;

const ATTEMPTS = 8;

/**
 * Adds one to today's total for a known event. Never throws: a count that cannot be written is simply lost, and
 * nothing else is affected. Returns whether the count was recorded.
 */
export async function addCount(store: CounterStore, event: string, now = new Date()): Promise<boolean> {
  if (!isKnownEvent(event)) return false;
  const key = eventKey(capDay(now), event);
  try {
    for (let i = 0; i < ATTEMPTS; i++) {
      const cur = await store.getWithMetadata(key, { type: 'text' });
      const next = String((Number(cur?.data) || 0) + 1);
      const res = cur?.etag ? await store.set(key, next, { onlyIfMatch: cur.etag }) : await store.set(key, next, { onlyIfNew: true });
      if (res.modified) return true;
    }
  } catch {
    /* lost, not fatal */
  }
  return false;
}

/** Today's (or any day's) totals for the given events, for the admin view. Events with no count read as 0. */
export async function readCounts(store: CounterStore, day: string, events: string[]): Promise<Record<string, number>> {
  const out: Record<string, number> = {};
  for (const e of events) {
    try {
      const cur = await store.getWithMetadata(eventKey(day, e), { type: 'text' });
      out[e] = Number(cur?.data) || 0;
    } catch {
      out[e] = 0;
    }
  }
  return out;
}

/** Every event name there is, for the admin view. */
export const ALL_EVENTS: string[] = [
  ...FIXED_EVENTS,
  ...BLOCK_REASONS.map((r) => `coach.turn.blocked.${r}`),
  ...BROWSER_FIXED_EVENTS,
  ...RHYTHM_NAMES.map((r) => `onboarding.rhythm.${r}`),
  ...START_CHOICES.map((c) => `onboarding.start.${c}`),
  ...SCREENS.map((sc) => `page.view.${sc}`),
  ...SELECT_TOPIC_IDS.flatMap((id) => [`coach.select.model-found.${id}`, `coach.select.card.${id}`]),
];

/** The last `n` Minnesota days, newest first, each as YYYY-MM-DD. */
export function recentDays(n: number, now = new Date()): string[] {
  const out: string[] = [];
  for (let i = 0; out.length < n && i < n + 4; i++) {
    const d = capDay(new Date(now.getTime() - i * 86400000));
    if (!out.includes(d)) out.push(d);
  }
  return out;
}

/** The slice of a Blobs store the admin view needs. */
export interface RangeStore extends CounterStore {
  list(opts: { prefix: string }): Promise<{ blobs: { key: string }[] }>;
}

/** Totals for the given days: day -> event -> count. Days and events with no record are simply absent. */
export async function readRange(store: RangeStore, days: string[]): Promise<Record<string, Record<string, number>>> {
  const wanted = new Set(days);
  const out: Record<string, Record<string, number>> = {};
  const { blobs } = await store.list({ prefix: 'm/' });
  const keys = blobs.map((b) => b.key).filter((k) => wanted.has(k.split('/')[1]));
  for (let i = 0; i < keys.length; i += 20) {
    await Promise.all(
      keys.slice(i, i + 20).map(async (k) => {
        const [, d, e] = k.split('/');
        if (!d || !e || !isKnownEvent(e)) return;
        const cur = await store.getWithMetadata(k, { type: 'text' });
        (out[d] ??= {})[e] = Number(cur?.data) || 0;
      })
    );
  }
  return out;
}

