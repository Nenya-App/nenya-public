// Noticing Stretch's patterns with the small selection model (src/lib/stretchDetect.ts): the measuring tool only; the site does not use it (docs/coach-stretch-scope.md).
import { fallacyCandidates, STRETCH_DETECT_MAX } from '../src/lib/stretchDetect.ts';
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
