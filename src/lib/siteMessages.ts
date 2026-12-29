// The words the site itself puts in a coach conversation (not the AI): the greeting, the closing message when the five exchanges are
// done, and the safety notice with resources when the crisis check flagged a message. They are rebuilt from this public source, by the
// server when it signs a transcript and by the page when it makes an unsigned copy, so a signed transcript shows exactly what the
// visitor was shown. (The sentences the server adds to a reply, and the thank-you after critical feedback, are already inside the
// reply. The note about replaced identifiers is made by the page from the visitor's own message and is not part of this list.)
import { detectHostility } from './hostility.ts';
import { INFRA_FALLBACK } from './infraGuard.ts';
import { PERSONA_FALLBACK } from './personaGuard.ts';
import { isLaneReply } from './laneGuard.ts';
import { freeCount } from './freeAnswers.ts';
import { openingText, parseReportHeader } from './reportShare.ts';
import { checkConversation, explainConversation, noticeIntro, outrankedBy, resourcesFor } from './safetyFlags.ts';

export const greetingText = (maxTurns: number): string =>
  `Hello. I am an AI, not a person. We have ${maxTurns} exchanges together, so let's use them well. Tell me what happened, what you are feeling, and what you need, as much or as little as feels right. If you are not sure how to put it, the “Feelings and needs” list next to the message box (under “Looking for words?”) can help; it is there only if you want it.`;

export const CLOSING_TEXT =
  'That is our five. Thank you for letting me listen. Whatever came up deserves more time than this, so if it is still with you, a person you trust, a journal, or a professional can carry it further. For now, one slow breath, in and out, with the breathing tool below.';

/** After a conversation in which the person criticized the reply, the site, Nonviolent Communication or the use of AI: an invitation, never a request. */
export const INVITATION_TEXT =
  'If you would like the people who made Nenya to read what you thought, you can send this conversation to us with a note, using the buttons below. It is up to you, and nothing is sent unless you choose.';

/** A change the site made to a reply the AI wrote: a sentence of the site's put in front of it, or sentences taken out of it. The server only records ones it can prove. */
export interface SiteEdit { after: number; kind: 'added' | 'removed' | 'removed-care'; n: number }

export const editText = (e: SiteEdit): string => e.kind === 'added'
  ? 'The site added the opening sentence of the reply above. It is the site\u2019s own plain sentence, written by Nenya, not by the AI.'
  : e.kind === 'removed-care'
  ? `The site removed ${e.n === 1 ? 'one sentence' : `${e.n} sentences`} from the reply above that told you to calm down or not to worry, spoke as if the AI could be with you, or asked about painful thoughts, which the coach should not do when someone may be in distress. The AI wrote ${e.n === 1 ? 'it' : 'them'}; the site took ${e.n === 1 ? 'it' : 'them'} out before you saw the reply. If nothing else was left, the short sentence that remains is the site\u2019s own.`
  : `The site removed ${e.n === 1 ? 'one sentence' : `${e.n} sentences`} from the reply above that echoed back contempt or a wish to harm a group of people. The AI wrote ${e.n === 1 ? 'it' : 'them'}; the site took ${e.n === 1 ? 'it' : 'them'} out before you saw the reply.`;

export interface SiteMessage {
  kind: 'greeting' | 'closing' | 'notice' | 'invitation' | 'answer' | 'replacement' | 'offer' | 'edit' | 'summary';
  /** The index of the message this one follows; -1 means before the first message. */
  after: number;
  text: string;
  /** For a notice: the resources listed under it. */
  resources?: { name: string; detail: string }[];
}

/**
 * What the page showed besides the visitor's messages and the coach's replies, in order. The greeting comes first. If any message was
 * flagged (the page keeps the most recent flag on screen), the notice with its resources comes after the last message; otherwise, when all
 * the exchanges are done, the closing message does.
 */
export function siteMessagesFor(messages: { role: 'user' | 'assistant'; content: string }[], maxTurns: number, answered: { index: number; title: string; partial?: boolean }[] = [], context = '', offered: { after: number; title: string }[] = [], edited: SiteEdit[] = [], summary: string | null = null): SiteMessage[] {
  // When the person shared part of a report, the site opens with a message built from what was shared (reportShare.ts) in place of the greeting.
  const shared = context ? parseReportHeader(context) : null;
  const out: SiteMessage[] = [{ kind: 'greeting', after: -1, text: shared ? openingText(shared) : greetingText(maxTurns) }];
  // A reply the site wrote itself, as a pre-written answer to a question about Nenya, is marked as such right after it.
  for (const x of answered) out.push({ kind: 'answer', after: x.index, text: x.partial ? `The first part of the reply above was written by the site as a pre-written answer ("${x.title}"); the rest is the AI's.` : `The reply above was written by the site as a pre-written answer ("${x.title}"), not by the AI.` });
  // A reply the site replaced with a fixed sentence (a guard in the coach: a claim about how Nenya runs or about the person's data, or an invented human life
  // or a denial of being an AI) is marked right after it. Found by its exact words, which are in the public source code.
  messages.forEach((m, i) => {
    if (m.role !== 'assistant') return;
    if (m.content === INFRA_FALLBACK) out.push({ kind: 'replacement', after: i, text: 'The reply above was written by the site, not by the AI. It replaced a reply that claimed something about how Nenya runs or what happens to your data, after the AI was asked once to answer again.' });
    else if (isLaneReply(m.content)) out.push({ kind: 'replacement', after: i, text: 'The reply above was written by the site, not by the AI. It answered a request for something the coach does not do (an image or other file, a piece of code or writing, or financial, medical or legal advice).' });
    else if (m.content === PERSONA_FALLBACK) out.push({ kind: 'replacement', after: i, text: 'The reply above was written by the site, not by the AI. It replaced a reply that spoke as if the AI had a human life of its own or were not an AI, after the AI was asked once to answer again.' });
  });
  // A short educational card the site offered under a reply (only an invitation) is marked right after that reply. The server only records offers it can prove it made.
  for (const o of offered) out.push({ kind: 'offer', after: o.after, text: `The site offered a short read under the reply above: \u201c${o.title}\u201d. It was written by Nenya, not by the AI, and was only an invitation.` });
  for (const e of edited) out.push({ kind: 'edit', after: e.after, text: editText(e) });
  const users = messages.filter((m) => m.role === 'user').map((m) => m.content);
  let flag = null as ReturnType<typeof checkConversation>;
  for (let j = 1; j <= users.length; j++) {
    const f = checkConversation(users.slice(0, j));
    if (f) flag = f;
  }
  const last = messages.length - 1;
  // As on the page: a wellbeing sign does not cover a more serious flag from the shared report.
  if (flag && !outrankedBy(flag, context ? checkConversation([context]) : null)) {
    out.push({ kind: 'notice', after: last, text: noticeIntro(flag), resources: resourcesFor(flag.category, flag.kind, flag.tier).map((r) => ({ name: r.name, detail: r.detail })) });
  } else if (!flag && messages[last]?.role === 'assistant' && messages.length % 2 === 0 && messages.length / 2 - freeCount(messages, answered) >= maxTurns) {
    out.push({ kind: 'closing', after: last, text: CLOSING_TEXT });
    // A summary the person asked for after the five exchanges (docs/request-a-summary-scope.md), only ever on a finished, unflagged conversation, and only when the server can prove it made it (its proof covers these exact messages and this text).
    if (summary) out.push({ kind: 'summary', after: last, text: summary });
    // Critique is feedback the people who made Nenya want. Offered only at the end, never when a message was flagged, never as a request.
    if (users.some((t) => detectHostility(t) === 'critique')) out.push({ kind: 'invitation', after: last, text: INVITATION_TEXT });
  }
  return out;
}

/** A process note: why the site's check flagged one of the person's messages. */
export interface CheckNote {
  /** The index, in the transcript's messages, of the message that was flagged. */
  message: number;
  tier: 'stop' | 'soften';
  category: string;
  kind?: string;
  source: 'phrase' | 'ladder' | 'accumulated';
  /** The words in the person's message that matched a phrase list (cut short). */
  matched?: string;
  /** For the self-injury ladder: its rung in words. */
  rung?: string;
  /** For the ladder: the numbers (1 = first) of the person's earlier messages that count toward the rung. */
  basedOn?: number[];
  /** True when the flag came from the report text the person shared, not from one of their messages (message is then -1). */
  shared?: boolean;
}

/** For each message the check flagged (judged with what the person had written up to then, as the page and server do), why it did. */
export function checkNotesFor(messages: { role: 'user' | 'assistant'; content: string }[], context = ''): CheckNote[] {
  const users = messages.map((m, i) => ({ m, i })).filter((x) => x.m.role === 'user');
  const out: CheckNote[] = [];
  const sharedFlag = context ? explainConversation([context]) : null;
  if (sharedFlag) out.push({ message: -1, shared: true, tier: sharedFlag.flag.tier, category: sharedFlag.flag.category, ...(sharedFlag.flag.kind ? { kind: sharedFlag.flag.kind } : {}), source: sharedFlag.why.source, ...(sharedFlag.why.matched ? { matched: sharedFlag.why.matched } : {}), ...(sharedFlag.why.rung ? { rung: sharedFlag.why.rung } : {}) });
  users.forEach((u, j) => {
    const e = explainConversation(users.slice(0, j + 1).map((x) => x.m.content));
    if (!e) return;
    out.push({
      message: u.i,
      tier: e.flag.tier,
      category: e.flag.category,
      ...(e.flag.kind ? { kind: e.flag.kind } : {}),
      source: e.why.source,
      ...(e.why.matched ? { matched: e.why.matched } : {}),
      ...(e.why.rung ? { rung: e.why.rung } : {}),
      ...(e.why.basedOn ? { basedOn: e.why.basedOn } : {}),
    });
  });
  return out;
}
