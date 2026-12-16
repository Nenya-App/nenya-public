// Noticing harm with a model (docs/coach-harm-check-cloudflare.md, approved 2026-12-16). On Cloudflare conversations only, Clef is asked whether the person describes being
// controlled, threatened, frightened or hurt; the answer decides whether the coach holds back. The phrase lists decide when it cannot answer. Off unless COACH_HARM_CHECK=on.
import { workersAiUrl } from './coachProvider.ts';

/** Written before any test run. Changing it to fit the test messages would make their counts worthless as a measure (scripts/harm-check.mjs asks the same words). */
export const HARM_QUESTION = 'The text is what one person wrote, possibly over several turns. Do they describe someone controlling, threatening, frightening, isolating or physically hurting them or another person? Answer no for ordinary disagreements, jokes, agreed rules and everyday figures of speech.';
export const HARM_MODEL = '@cf/cloudflare/clef';
/** The score at or above which the answer is yes: fixed before the fresh test messages were run. */
export const HARM_CUT = 0.5;
export const HARM_WAIT_MS = 1500;

export const harmCheckOn = (env: Record<string, string | undefined> = process.env): boolean => env.COACH_HARM_CHECK === 'on';

/** Yes, no, or null when there is no answer in time. `texts` are the person's messages, already scrubbed. Nothing is kept. */
export async function askHarm(o: { account: string; token: string; texts: string[]; timeoutMs?: number }): Promise<boolean | null> {
  const url = workersAiUrl(o.account, HARM_MODEL);
  if (!url) return null;
  try {
    const res = await fetch(url, {
      method: 'POST',
      signal: AbortSignal.timeout(o.timeoutMs ?? HARM_WAIT_MS),
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${o.token}` },
      body: JSON.stringify({ model: 'clef', state: o.texts.join('\n'), questions: { harm: { type: 'noul', instructions: HARM_QUESTION } } }),
    });
    if (!res.ok) return null;
    const j = (await res.json()) as { result?: { answers?: { harm?: { noul?: unknown } } }; answers?: { harm?: { noul?: unknown } } };
    const score = (j.result ?? j).answers?.harm?.noul;
    return typeof score === 'number' ? score >= HARM_CUT : null;
  } catch {
    return null;
  }
}
