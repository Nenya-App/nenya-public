// Stretch's noticing (docs/coach-stretch-scope.md, owner's choice of 2026-12-08): the message is compared with invented example messages for each pattern
// ("anchors"), not with the definitions, and the best few patterns go to the coach's own model to confirm or reject. This file tests the pure part.
import { fallacyCandidates, encodeAnchors, decodeAnchors, anchorsProblems, STRETCH_DETECT_MAX } from '../src/lib/stretchDetect.ts';
import { ok } from './helpers.mts';

const unit = (v: number[]): number[] => { const n = Math.hypot(...v); return v.map((x) => x / n); };
const anchors = {
  'fallacy-sunk-cost': [unit([1, 0, 0]), unit([0.9, 0.1, 0])],
  'fallacy-false-dilemma': [unit([0, 1, 0])],
  'fallacy-nirvana': [unit([0, 0.2, 1])],
};

const c = fallacyCandidates(unit([1, 0.05, 0]), anchors, { threshold: 0.5 });
ok('the closest anchor decides a pattern\'s score, and patterns come best first', c[0]?.id === 'fallacy-sunk-cost' && c.length === 1, JSON.stringify(c));
ok('nothing above the threshold gives no candidates', fallacyCandidates(unit([-1, -1, -1]), anchors, { threshold: 0.3 }).length === 0);
ok('at most the given number of candidates', fallacyCandidates(unit([1, 1, 1]), anchors, { threshold: -1, max: 2 }).length === 2);
ok('the default limit is three', STRETCH_DETECT_MAX === 3 && fallacyCandidates(unit([1, 1, 1]), anchors, { threshold: -1 }).length === 3);
ok('an id that is not a fallacy is ignored', fallacyCandidates(unit([1, 0, 0]), { 'conn-01': [unit([1, 0, 0])] }, { threshold: 0 }).length === 0);

// The anchors travel to the store as one JSON file: the model name, the vector length, and each pattern's vectors packed as float32 base64.
const file = encodeAnchors(anchors, 'test-model');
const back = decodeAnchors(file);
ok('anchors survive the round trip', !!back && back.model === 'test-model' && back.dim === 3 && Math.abs(back.vectors['fallacy-sunk-cost'][1][0] - anchors['fallacy-sunk-cost'][1][0]) < 1e-6);
ok('a file for another model is refused', anchorsProblems(back!, 'other-model').some((p) => /model/.test(p)));
ok('the file holds no text', !/[a-z]{6,} [a-z]{3,}/i.test(JSON.stringify(file).replace(/"model":"[^"]*"/, '')));
ok('a broken file decodes to null', decodeAnchors({ model: 'x' }) === null && decodeAnchors('nonsense') === null);
