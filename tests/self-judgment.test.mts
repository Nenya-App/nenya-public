// Harsh judgment and "should / have to" language (src/lib/judgment.ts): what is recognised, what is not, and (further down) the note the coach gets, what
// stays gentle, and that crisis, distress and the other sensitive topics are unchanged. Invented sentences only.
import { judgmentIn } from '../src/lib/judgment.ts';
import { ok } from './helpers.mts';

const SELF = ["I'm such a fat pig. I should eat less.", "I'm so stupid.", "I am such an idiot", "I'm a failure.", "I'm a terrible mother.", 'I should be better at this by now.', 'I have to try harder.', "I shouldn't have said that.", 'I should have known better.', "I'm so ugly.", 'I hate my body.', 'I’m so lazy.'];
const OTHERS = ['He is such a selfish jerk.', 'My boss is an idiot.', 'People are so stupid.', 'What a jerk.'];
const NONE = ['I should call mum.', 'I should eat less sugar.', 'I have to go.', "I'm a pig farmer.", 'The pig is fat.', 'This kettle is useless.', 'My laptop is so stupid, haha.', 'He said I am stupid.', '"I am an idiot," the man in the queue kept saying.', "I'm not a failure.", 'In the film he is a selfish jerk.', 'The news says people are stupid.', "I'm weak at spelling."];
const STRONG = ["I'm worthless.", 'I hate myself.', 'I deserve to suffer.', "I'm disgusting.", "I don't deserve to eat.", "I'm so stupid. I hate myself.", "I'm a burden."];

const miss = (list: string[], good: (j: ReturnType<typeof judgmentIn>) => boolean): string => list.filter((s) => !good(judgmentIn(s))).join(' | ');
let m = miss(SELF, (j) => j.who === 'self' && !j.strong);
ok('self-judgment is recognised', !m, m);
m = miss(OTHERS, (j) => j.who === 'others');
ok('harsh judgment of others is recognised', !m, m);
m = miss(NONE, (j) => j.who === null && !j.strong);
ok('near-misses are left alone', !m, m);
m = miss(STRONG, (j) => j.strong && j.who === null);
ok('stronger words are marked strong and get nothing new', !m, m);
ok('"should" is noticed', judgmentIn('I should be better.').should && !judgmentIn("I'm so stupid.").should);
