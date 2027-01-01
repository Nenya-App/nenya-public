// addCount drops names that are not listed, so their totals would always read zero. These are counted in netlify/functions/coach.mts.
// (Other names counted there are still unlisted; listing one starts recording it, so each is the owner's decision.)
import { isKnownEvent, ALL_EVENTS } from '../src/lib/counters.ts';
import { ok } from './helpers.mts';

const names = [
  'coach.picker.venice', 'coach.picker.workers-ai', 'coach.picker.greenpt',
  'coach.summary.requested', 'coach.summary.refused.flagged', 'coach.summary.refused.cap', 'coach.summary.failed', 'coach.summary.served',
  'coach.aid.draft', 'coach.aid.refused', 'coach.offer.agreed',
  'coach.turn.blocked.age', 'coach.turn.blocked.language', 'coach.turn.blocked.language-screen',
  'coach.turn.blocked.language-screen.self-harm', 'coach.turn.blocked.language-screen.danger',
];
const missing = names.filter((n) => !isKnownEvent(n));
ok(`the summary, draft, offer, service and refusal counts are listed${missing.length ? `: ${missing.join(', ')}` : ''}`, missing.length === 0);
ok('and are read back for the admin page', names.every((n) => ALL_EVENTS.includes(n)));
ok('a value from anywhere else is still not a name', !isKnownEvent('coach.picker.someone') && !isKnownEvent('coach.turn.blocked.someone'));
