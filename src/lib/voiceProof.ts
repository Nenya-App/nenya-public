// What the AI voice may be asked to say (docs/coach-voice-scope.md): only text the coach's server wrote for this site, so /api/speak cannot be used to voice anything else.
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { CoachProvider } from './coachProvider.ts';

export const MAX_SPOKEN_CHARS = 3000; // the longest reply the coach sends
export const speakable = (text: unknown): text is string => typeof text === 'string' && text.trim().length > 0 && text.length <= MAX_SPOKEN_CHARS;

export const voiceProof = (secret: string, provider: CoachProvider, text: string): string => createHmac('sha256', secret).update(`speak|${provider}|${text}`).digest('base64url');

export function checkVoiceProof(secret: string, provider: CoachProvider, text: string, proof: unknown): boolean {
  if (typeof proof !== 'string') return false;
  const a = Buffer.from(voiceProof(secret, provider, text));
  const b = Buffer.from(proof);
  return a.length === b.length && timingSafeEqual(a, b);
}
