// The writing helper's one request: the person's words go to the coach route as a draft request (aid: 'draft'), and one suggested sentence comes back.
// Nothing is kept: no ticket, no history. The words are scrubbed of names and contact details on this device before they are sent.
import { scrubPII } from './piiScrub.ts';
import type { SafetyFlag } from './safetyFlags.ts';
import type { DeclinedTopic } from './helperTopics.ts';

export const HELPER_MAX_CHARS = 500;

export type HelperResult =
  | { kind: 'suggestion'; text: string }
  | { kind: 'care'; flag?: SafetyFlag }
  | { kind: 'none' }
  | { kind: 'topic'; topic: DeclinedTopic }
  | { kind: 'unavailable'; why: 'closed' | 'region' | 'busy' | 'model' | 'error' };

export async function askForSuggestion(text: string, session: { color1: string; color2: string }, human: string | null, fetchImpl: typeof fetch = fetch): Promise<HelperResult> {
  const clean = scrubPII(text.slice(0, HELPER_MAX_CHARS)).text;
  let res: Response;
  try {
    res = await fetchImpl('/api/coach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: clean }], session, aid: 'draft', ...(human ? { human } : {}) }),
    });
  } catch {
    return { kind: 'unavailable', why: 'error' };
  }
  let data: { reply?: unknown; draft?: unknown; refused?: unknown; topic?: unknown; flag?: SafetyFlag; blocked?: unknown; error?: unknown } = {};
  try {
    data = await res.json();
  } catch {
    /* no body */
  }
  if (res.status === 503 && data.error === 'helper-model') return { kind: 'unavailable', why: 'model' };
  if (res.status === 503) return { kind: 'unavailable', why: 'closed' };
  if (res.status === 403 && data.error === 'region') return { kind: 'unavailable', why: 'region' };
  if (res.status === 429) return { kind: 'unavailable', why: 'busy' };
  if (!res.ok) return { kind: 'unavailable', why: 'error' };
  if (data.flag && typeof data.reply !== 'string') return { kind: 'care', flag: data.flag }; // a stop: the conversation ended and help is shown, never a suggestion
  if (data.refused === 'care') return { kind: 'care', ...(data.flag ? { flag: data.flag } : {}) };
  if (data.refused === 'none') return { kind: 'none' };
  if (data.refused === 'topic' && typeof data.topic === 'string') return { kind: 'topic', topic: data.topic as DeclinedTopic };
  if (data.blocked) return { kind: 'care' };
  if (data.draft === true && typeof data.reply === 'string' && data.reply.trim()) return { kind: 'suggestion', text: data.reply.trim() };
  return { kind: 'unavailable', why: 'error' };
}
