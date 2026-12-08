// Stretch's noticing (docs/coach-stretch-scope.md; owner's choice of 2026-12-08: "Examples, then the coach confirms"). The small embedding model (src/lib/selectModel.ts)
// compares the person's message with invented example messages for each informal fallacy (the "anchors"), not with the definitions: on 2026-12-08 the definitions
// put the right pattern first for 1 everyday message in 20, the examples for 8 in 10 on a ten-pattern trial (but for 6 in 100 across all 130 patterns, measured
// the same day with scripts/eval-stretch-detect.mts). A pattern's score is its closest anchor. The best few above a threshold are only
// candidates: the coach's own model is asked to confirm one or none before any card is offered (netlify/functions/coach.mts).
// The anchors are vectors only. The example messages themselves are invented, kept in the owner's private folder, and turned into vectors offline by
// scripts/eval-stretch-detect.mts; the vectors go to the site's private store (key STRETCH_ANCHORS_KEY) and hold no text.
import { cosine, type Candidate } from './semanticSelect.ts';

export const STRETCH_DETECT_MAX = 3;
/** A starting point only: at 0.45 on the first measurement (2026-12-08) everyday messages got a candidate 79% of the time, and each candidate costs one confirm call. The owner decides. */
export const STRETCH_DETECT_THRESHOLD = 0.45;
export const STRETCH_ANCHORS_KEY = 'stretch/anchors.json';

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

export interface AnchorsFile { model: string; dim: number; vectors: Record<string, string[]> }
export interface Anchors { model: string; dim: number; vectors: Record<string, number[][]> }

const pack = (v: number[]): string => Buffer.from(new Float32Array(v).buffer).toString('base64');
const unpack = (s: string): number[] => { const b = Buffer.from(s, 'base64'); return Array.from(new Float32Array(b.buffer, b.byteOffset, Math.floor(b.byteLength / 4))); };

/** The store file for a set of anchors. */
export function encodeAnchors(vectors: Record<string, number[][]>, model: string): AnchorsFile {
  const dim = Object.values(vectors).find((v) => v.length)?.[0].length ?? 0;
  return { model, dim, vectors: Object.fromEntries(Object.entries(vectors).map(([id, vs]) => [id, vs.map(pack)])) };
}

/** The anchors in a store file, or null when it is not one. */
export function decodeAnchors(raw: unknown): Anchors | null {
  if (!raw || typeof raw !== 'object') return null;
  const f = raw as Partial<AnchorsFile>;
  if (typeof f.model !== 'string' || typeof f.dim !== 'number' || !f.vectors || typeof f.vectors !== 'object') return null;
  const vectors: Record<string, number[][]> = {};
  for (const [id, vs] of Object.entries(f.vectors)) {
    if (!Array.isArray(vs) || !vs.every((s) => typeof s === 'string')) return null;
    vectors[id] = vs.map(unpack);
  }
  return { model: f.model, dim: f.dim, vectors };
}

/** Why a set of anchors cannot be used with this model (empty when it can). */
export function anchorsProblems(a: Anchors, model: string): string[] {
  const out: string[] = [];
  if (a.model !== model) out.push(`made with another model (${a.model})`);
  const ids = Object.keys(a.vectors);
  if (!ids.length) out.push('has no patterns');
  if (ids.some((id) => !isFallacyId(id))) out.push('has an id that is not a fallacy');
  if (Object.values(a.vectors).some((vs) => vs.some((v) => v.length !== a.dim))) out.push('has a vector of the wrong length');
  return out;
}
