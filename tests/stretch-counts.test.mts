// Every count the coach function writes for Stretch must be a registered name: an unregistered one is silently dropped.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';
import { isKnownEvent } from '../src/lib/counters.ts';

const written = ['ask', 'runs', 'aside', 'softened', 'notice.one', 'notice.none', 'notice.phrase'].map((n) => `coach.stretch.${n}`).concat('coach.offer.stretch');
ok('every Stretch count is a registered name', written.every((e) => isKnownEvent(e)), written.filter((e) => !isKnownEvent(e)).join(' '));
const source = readFileSync(new URL('../netlify/functions/coach.mts', import.meta.url), 'utf8');
ok('and the function writes no other kind of Stretch count', [...source.matchAll(/coach\.stretch\.([a-z]+)/g)].every((m) => ['ask', 'notice', ''].includes(m[1])));
