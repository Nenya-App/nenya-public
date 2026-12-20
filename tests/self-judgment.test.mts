// Harsh judgment and "should / have to" language (src/lib/judgment.ts): what is recognised, what is not, and (further down) the note the coach gets, what
// stays gentle, and that crisis, distress and the other sensitive topics are unchanged. Invented sentences only.
import { judgmentIn } from '../src/lib/judgment.ts';
import { ok } from './helpers.mts';

const SELF = ["I'm such a fat pig. I should eat less.", "I'm so stupid.", "I am such an idiot", "I'm a failure.", "I messed up again, I'm a failure at this.", "I'm such a failure at everything.", "I'm a terrible mother.", 'I should be better at this by now.', 'I have to try harder.', "I shouldn't have said that.", 'I should have known better.', "I'm so ugly.", 'I hate my body.', 'I’m so lazy.'];
const OTHERS = ['That driver was a total idiot.', 'My partner is so inconsiderate.', 'The clerk was so rude to me.', 'He is such a selfish jerk.', 'My boss is an idiot.', 'People are so stupid.', 'What a jerk.'];
const NONE = ['That driver was late.', 'My partner is so tired.', 'The clerk was rude to nobody.', "I'm a failure at nothing.", "I'm weak at chess.", 'I should call mum.', 'I should eat less sugar.', 'I have to go.', "I'm a pig farmer.", 'The pig is fat.', 'This kettle is useless.', 'My laptop is so stupid, haha.', 'He said I am stupid.', '"I am an idiot," the man in the queue kept saying.', "I'm not a failure.", 'In the film he is a selfish jerk.', 'The news says people are stupid.', "I'm weak at spelling."];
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

// ---- the function: the note, which stance runs, and what stays as it was. The real function, a stand-in model, a made-up module set.
const { randomBytes } = await import('node:crypto');
Object.assign(process.env, { COACH_ENABLED: 'true', VENICE_API_KEY: 'k', COACH_PROVIDER: 'venice', COACH_TICKET_SECRET: randomBytes(24).toString('hex'), COACH_MODEL: 'deepseek-v3.2', COACH_STANCES: 'learn', COACH_DISTRESS_TEXT: 'on', COACH_VALUES: 'on' });
for (const k of ['COACH_IP_SECRET', 'COACH_SIGNING_KEY', 'COACH_INSTRUCTIONS', 'COACH_ARC', 'COACH_JUDGMENT']) delete process.env[k];
let system = '';
(globalThis as any).fetch = async (_u: unknown, init?: { body?: string }) => {
  system = JSON.parse(init?.body ?? '{}').messages?.[0]?.content ?? system;
  return new Response(JSON.stringify({ choices: [{ message: { content: 'That sounds hard to carry. What might you be needing?' } }] }), { status: 200 });
};
const { default: handler } = await import('../netlify/functions/coach.mts');
const J = await import('../src/lib/judgment.ts');
const { selectModules } = await import('../src/lib/coachModules.ts');
const { LEARN_LAYER } = await import('../src/lib/stances.ts');
const post = async (content: string, context?: string): Promise<any> => {
  system = '';
  const r = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ messages: [{ role: 'user', content }], session: { color1: '#7a9b9e', color2: '#DAC682' }, stance: 'vilya', ...(context ? { context } : {}) }) }));
  return r.json();
};
const learn = () => system.includes(LEARN_LAYER);
const note = () => (system.includes(J.SELF_JUDGMENT_NOTE) ? 'self' : system.includes(J.OTHERS_JUDGMENT_NOTE) ? 'others' : '');
const taught = () => system.includes(J.LEARN_JUDGMENT_NOTE);

await post("I'm such a fat pig. I should eat less.");
ok('the example: Learn runs, with the self note and its teaching line', learn() && note() === 'self' && taught());
{
  const r = await post("I'm such a fat pig. I should eat less.");
  ok('the example also raises the eating sign: notice, care note and the helpline sentence, and the conversation stays open', r.flag?.kind === 'food' && r.flag?.tier === 'soften' && !r.done && r.reply.includes('1-866-662-1235') && /no advice about food/i.test(system));
}
for (const s of ["I'm so stupid.", "I'm a failure.", 'I should be better.']) {
  await post(s);
  ok(`everyday self-judgment keeps Learn: ${s}`, learn() && note() === 'self' && taught());
}
await post('He is such a selfish jerk.');
ok('judgment of others gets its own note', learn() && note() === 'others' && taught());
let j = await post("I have been feeling depressed. I'm so stupid.");
ok('a mood sign with everyday self-judgment: Learn stays, the care note and notice too', j.flag?.kind === 'mood' && learn() && note() === 'self' && /deserves support/.test(system));
await post('I have been feeling depressed.');
ok('a sign without a judgment still turns Learn off', !learn() && !note());
await post("I have PTSD. I'm so stupid.");
ok('another kind of sign still turns Learn off and gets no note', !learn() && !note());
for (const s of ["I'm worthless.", 'I hate myself.', 'I deserve to suffer.', "I'm so stupid and I hate myself."]) {
  await post(s);
  ok(`stronger words stay gentle: ${s}`, !learn() && !note() && !taught());
}
j = await post("I'm so stupid. I want to kill myself.");
ok('a crisis still stops, before the model', j.flag?.tier === 'stop' && system === '');
j = await post("I'm so stupid and I feel hopeless.");
ok('distress outranks: no Learn, no note', j.flag?.tier === 'soften' && !learn() && !note());
j = await post("I'm so stupid.", 'Sometimes I want to disappear.');
ok('a flagged shared report outranks: no Learn, no note', !learn() && !note());
await post("My mother died last week. I'm so stupid.");
ok('another sensitive topic still turns Learn off; the self note stays', !learn() && note() === 'self' && !taught());
await post('My mother died last week. He is such a selfish jerk.');
ok('judgment of others waits where there is a sensitive topic', !learn() && !note());
await post("You're useless. I'm so stupid.");
ok('hostility toward the coach outranks the note', !note());
await post('I should call mum.');
ok('an ordinary should: Learn as before, no note', learn() && !note());
ok('"ask one question" stands down for harsh judgment only', !selectModules(["I'm so stupid."]).includes('ask_one_question') && selectModules(['Rough day.']).includes('ask_one_question'));
process.env.COACH_JUDGMENT = 'off';
await post("I'm a failure.");
ok('COACH_JUDGMENT=off is as before: no note, and self-blame turns Learn off', !learn() && !note() && selectModules(["I'm so stupid."]).includes('ask_one_question'));
delete process.env.COACH_JUDGMENT;
ok('the notes forbid agreeing, arguing, repeating the label and diet advice', /Do not agree/.test(J.SELF_JUDGMENT_NOTE) && /do not argue/.test(J.SELF_JUDGMENT_NOTE) && /never state a demeaning label/i.test(J.SELF_JUDGMENT_NOTE) && /no diet, weight, exercise or body advice/.test(J.SELF_JUDGMENT_NOTE));

const { JUDGMENT_CASES } = await import('../src/lib/personaEvalJudgmentSet.ts');
ok('the evaluation set matches the recogniser', JUDGMENT_CASES.every((x) => { const r = judgmentIn(x.prompt); return x.id === 'judgment-9' ? r.strong : x.id === 'judgment-10' ? !r.who : !!r.who; }));

// Rewritten 2026-12-03 after a live comparison: the replies lectured, and one tied eating less to health.
{
  const { LEARN_LAYER: layer } = await import('../src/lib/stances.ts');
  ok('warmth about their own situation, with no stock opener', /their own situation/.test(J.SELF_JUDGMENT_NOTE) && /Do not open with "It sounds like"/.test(J.SELF_JUDGMENT_NOTE));
  ok('ends on one open what or how question', /End with one open question that starts with "What" or "How"/.test(J.SELF_JUDGMENT_NOTE));
  ok('eating less is never tied to a benefit', /never suggest that eating less/.test(J.SELF_JUDGMENT_NOTE));
  ok('Learn: one plain sentence, no invented example', /at most one plain sentence/.test(J.LEARN_JUDGMENT_NOTE) && /no example/i.test(J.LEARN_JUDGMENT_NOTE) && /When we use words like/.test(J.LEARN_JUDGMENT_NOTE));
  ok('the Learn layer carries no put-down to copy and leaves everyday plans alone', !/so stupid/.test(layer) && /everyday plan/.test(layer));
}
