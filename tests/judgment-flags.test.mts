// The observation blank's quiet check for judgment shapes (docs/coach-stretch-sentence-builder.md). It only points; it never decides.
import { judgmentCues, observationNudge } from '../src/lib/judgmentFlags.ts';
import { ok } from './helpers.mts';

const kinds = (t: string) => judgmentCues(t).map((c) => c.kind).sort().join(',');
ok('a plain observation has no cues', judgmentCues('You came in at 9:40 and the meeting started at 9:00.').length === 0 && judgmentCues('').length === 0);
ok('an absolute is noticed, whole words only, any case', kinds('You ALWAYS leave the door open.') === 'absolute' && kinds('Nobody listens') === 'absolute' && judgmentCues('You neverending story').length === 0);
ok('a should is noticed, with the contraction', kinds('You should have called.') === 'should' && kinds("You shouldn't talk like that") === 'should');
ok('a label for a person is noticed', kinds('You are so lazy') === 'label' && kinds('That was selfish of you') === 'label');
ok('a guess about why is noticed', kinds('You did it on purpose') === 'motive' && kinds("She doesn't care about us") === 'motive');
ok('each cue is listed once, with the words as written', judgmentCues('Always, always lazy and never on time').map((c) => c.word).join('|') === 'Always|lazy|never');
ok('a word that only contains a cue is not one (lazyboy, alwaysfresh)', judgmentCues('lazyboy and alwaysfresh').length === 0);
ok('the nudge is a question, never a verdict, and names what was noticed', /\?$/.test(observationNudge(judgmentCues('You always interrupt')) ?? '') && /always/i.test(observationNudge(judgmentCues('You always interrupt')) ?? '') && !/\b(wrong|bad|must|should)\b/i.test(observationNudge(judgmentCues('You always interrupt')) ?? ''));
ok('no cues gives no nudge', observationNudge([]) === null);
