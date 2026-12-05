// Answers the site writes itself never reach the model, so they use no exchange and count toward no limit, up to this many a conversation (owner, 2026-12-05).
// Which replies those were is read back from the conversation, which the ticket protects, so the page cannot claim it.
import { isLaneReply } from './laneGuard.ts';

export const FREE_ANSWER_LIMIT = 5;

/** How many replies in the conversation were free. `answered` marks the pre-written answers about Nenya (a partial one went to the model, so it counts). */
export function freeCount(messages: { role: 'user' | 'assistant'; content: string }[], answered: { index: number; partial?: boolean }[] = []): number {
  const about = new Set(answered.filter((a) => !a.partial).map((a) => a.index));
  return Math.min(FREE_ANSWER_LIMIT, messages.filter((m, i) => m.role === 'assistant' && (about.has(i) || isLaneReply(m.content))).length);
}
