// Reviewer codes (docs/coach-review-panel-scope.md). The site holds only each code's SHA-256, listed as `label:hash` in COACH_REVIEWER_CODES; removing an
// entry revokes the code. A valid code raises that reviewer's daily message allowance and opens nothing else. Off unless COACH_REVIEW=on.
import { tokenMatches } from './ownerAuth.ts';

/** Messages a day for one reviewer code (owner, 2026-12-15). */
export const REVIEWER_TURNS = 60;

/** Wrong codes one connection may try in a day before the check refuses it (on top of the coach's per-minute limit). Codes are long and random, so this only stops guessing. */
export const REVIEWER_CHECKS = 10;

/** The label of the reviewer whose code this is, or null. */
export function reviewerFor(code: string | null | undefined, env: Record<string, string | undefined> = process.env): string | null {
  if (env.COACH_REVIEW !== 'on' || !code) return null;
  let found: string | null = null;
  for (const entry of (env.COACH_REVIEWER_CODES ?? '').split(',')) {
    const at = entry.indexOf(':');
    const label = entry.slice(0, at).trim();
    if (at > 0 && label && tokenMatches(code, entry.slice(at + 1))) found = label;
  }
  return found;
}
