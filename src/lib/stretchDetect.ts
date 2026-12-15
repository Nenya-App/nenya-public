// NOT USED BY THE SITE. Kept as the measuring tool for scripts/eval-stretch-detect.mts and the record of why: the owner first chose (2026-12-08) "Examples, then the coach
// confirms", and after the measurement below chose instead that the coach's own model picks from all the patterns (src/lib/stretchStance.ts). The small embedding model (src/lib/selectModel.ts)
// compares the person's message with invented example messages for each informal fallacy (the "anchors"), not with the definitions: on 2026-12-08 the definitions
// put the right pattern first for 1 everyday message in 20, the examples for 8 in 10 on a ten-pattern trial (but for 6 in 100 across all 130 patterns, measured
// the same day with scripts/eval-stretch-detect.mts). A pattern's score is its closest anchor. The best few above a threshold are only
// candidates.
// The anchors are vectors only. The example messages themselves are invented, kept in the owner's private folder, and turned into vectors offline by
// scripts/eval-stretch-detect.mts; the vectors hold no text.
import { cosine, type Candidate } from './semanticSelect.ts';

export const STRETCH_DETECT_MAX = 3;

const isFallacyId = (id: string): boolean => id.startsWith('fallacy-');

/** The patterns whose closest anchor is at or above the threshold, best first, at most `max`. */
export function fallacyCandidates(messageVec: number[], anchors: Record<string, number[][]>, opts: { threshold: number; max?: number }): Candidate[] {
  const out: Candidate[] = [];
  for (const [id, vecs] of Object.entries(anchors)) {
    if (!isFallacyId(id) || !vecs.length) continue;
    let best = -Infinity;
    for (const v of vecs) best = Math.max(best, cosine(messageVec, v));
    if (best >= opts.threshold) out.push({ id, score: best });
  }
  return out.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id)).slice(0, opts.max ?? STRETCH_DETECT_MAX);
}
