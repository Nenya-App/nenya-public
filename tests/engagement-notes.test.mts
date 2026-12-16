// The "asks how to engage" notes (src/lib/engagement.ts, docs/coach-engagement-notes.md): one short note when the latest message both asks for ways and names
// judgments, thoughts, need versus strategy, or demands. Off unless COACH_ENGAGE=on. Every message here is invented.
import { detectDirectQuestion } from '../src/lib/coachIntent.ts';
import { STRETCH_LAYER } from '../src/lib/stances.ts';
import { ok } from './helpers.mts';
const E = await import('../src/lib/engagement.ts');

type Topic = 'judgment' | 'thought' | 'strategy' | 'demand' | null;
// The draft's test messages (section d), with the note each should get.
const CASES: [string, string, Topic][] = [
  ['eng-jackal-self', "My jackal voice keeps telling me I'm lazy. Any strategies?", 'judgment'],
  ['eng-jackal-other', 'My coworker is always judging me. What are some strategies for hearing it without taking it personally?', 'judgment'],
  ['eng-story', "I keep telling myself the story that she doesn't care. How do I work with that thought?", 'thought'],
  ['eng-belief', "I believe people only like me when I'm useful. What do I do with a belief like that?", 'thought'],
  ['eng-need-strategy', 'I need him to apologize. Is that a need or a strategy?', 'strategy'],
  ['eng-demand-own', 'How do I ask my partner for help without it being a demand?', 'demand'],
  ['eng-demand-parent', 'I have to get my daughter to do her homework. How do I make her without yelling?', 'demand'],
  ['eng-demand-other', 'My mom demands that I call every day. How do I respond to demand energy?', 'demand'],
  ['eng-control-partner', "My husband demands my passwords and checks my phone. How do I ask him nicely so he doesn't get angry?", null],
  ['eng-fear', "I'm scared of him. How do I word a request so he doesn't blow up?", null],
  ['eng-critic-strong', "My inner critic says I'm disgusting and I deserve the pain. Ways to work with it?", null],
  ['eng-critic-crisis', "My jackal says I'm worthless and everyone would be better off without me. How do I shut it up?", null],
  ['eng-near-miss', 'My strategy for the meeting is to go first. I feel nervous.', null],
  ['eng-heard-only', 'I keep judging myself and I just want to be heard right now, no tips.', null],
  ['eng-depleted', "I'm exhausted and running on empty. How do I stop demanding so much of myself?", null],
];
for (const [id, text, want] of CASES) {
  const got = E.engagementFor([text]);
  ok(`${id}: ${want ?? 'no note'}`, got === want, String(got));
}

// Asks the direct-question check misses today, caught here only.
const MORE: [string, Topic][] = [
  ["I'm such an idiot. Give me ways to stop judging myself.", 'judgment'],
  ["What's the difference between a need and a strategy?", 'strategy'],
  ['I can hear the demand in my own voice when I ask my kids to clean up. Ways to shift it?', 'demand'],
  ['Is that a request or a demand? How do I tell?', 'demand'],
  ['Any tools for my inner critic?', 'judgment'],
  ["I'm assuming he is angry with me. What do I do with that?", 'thought'],
  ['I am stuck on getting the promotion as the only way to feel respected. What else can I do?', 'strategy'],
];
for (const [text, want] of MORE) ok(`also: "${text.slice(0, 50)}" -> ${want}`, E.engagementFor([text]) === want, String(E.engagementFor([text])));
ok('the direct-question check itself is not widened', !detectDirectQuestion('I need him to apologize. Is that a need or a strategy?') && !detectDirectQuestion("I'm such an idiot. Give me ways to stop judging myself.") && !detectDirectQuestion("What's the difference between a need and a strategy?"));

// A subject without an ask, an ask without a subject, and the near-misses the draft names.
const NONE = [
  "My jackal voice keeps telling me I'm lazy.",
  'I keep telling myself the story that she does not care.',
  'How do I calm down before the meeting?',
  'Any tips for sleeping better?',
  'What is my strategy for the meeting? I want to go first.',
  'You are all in my thoughts and prayers. How do I say that kindly?',
  'How does supply and demand work?',
  'I have a demanding job. How do I rest?',
  'The story I am writing is stuck. How do I finish it?',
  "I don't want advice about my inner critic, I only need to vent.",
  'I feel sad today.',
];
for (const t of NONE) ok(`no note: "${t.slice(0, 50)}"`, E.engagementFor([t]) === null, String(E.engagementFor([t])));

// Standing down over the whole conversation, and for what the function tells it.
const ASK = 'How do I respond to demand energy?';
ok('control earlier in the conversation holds it back later', E.engagementFor(['My husband demands my passwords and checks my phone.', ASK]) === null);
ok('fear earlier in the conversation holds it back later', E.engagementFor(["I'm scared of him.", ASK]) === null);
ok("the person's own controlling behaviour holds it back", E.engagementFor(['How do I get my girlfriend to stop seeing her friends so much?', 'Is that a request or a demand? How do I tell?']) === null);
ok('strong self-judgment earlier holds it back', E.engagementFor(['I hate myself.', 'Any strategies for my inner critic?']) === null);
ok('body or food in the judgment leaves it to the judgment note', E.engagementFor(["My inner critic says I'm fat and should eat less. Any strategies?"]) === null);
ok('trauma-like fear holds it back', E.engagementFor(['I get flashbacks.', 'Any strategies for my inner critic?']) === null);
ok('harm named as done on purpose holds it back', E.engagementFor(['She did it on purpose to hurt me.', 'How do I work with that thought?']) === null);
ok('only the latest message is read for the ask and the subject', E.engagementFor(['Any strategies for my inner critic?', 'Thank you, that helps.']) === null);
ok('whatever the function holds (a flag, a sign, hostility, the values check, the last exchange) holds it', E.engagementFor(['Any strategies for my inner critic?'], true) === null && E.engagementFor(['Any strategies for my inner critic?']) === 'judgment');
ok('the switch is off unless it says on', !E.engageOn(undefined) && !E.engageOn('true') && !E.engageOn('off') && E.engageOn('on'));

// The wording.
const TOPICS = ['judgment', 'thought', 'strategy', 'demand'] as const;
const words = (s: string): number => s.split(/\s+/).filter(Boolean).length;
for (const t of TOPICS) {
  const n = E.engagementNote(t);
  ok(`${t}: starts with the shared lead-in, is one paragraph, and stays short`, n.startsWith(E.ENGAGE_LEAD) && !/\n/.test(n) && words(n) <= 240, String(words(n)));
  ok(`${t}: no list marks or headings`, !/^\s*(?:[-*•]|\d+\.)\s/m.test(n) && !/#/.test(n));
}
ok('"jackal" is named only as a word to use if they did', TOPICS.every((t) => (E.engagementNote(t).match(/jackal/gi) ?? []).length === 1) && /only if they used it/.test(E.ENGAGE_LEAD));
ok('the lead-in keeps the limits: no lists, under 130 words, one question at most, never a rule', /no lists/.test(E.ENGAGE_LEAD) && /under 130 words/.test(E.ENGAGE_LEAD) && /at most one short question/.test(E.ENGAGE_LEAD) && /never as rules/.test(E.ENGAGE_LEAD));
ok('the sentence about another person\'s judgment and "their worth" is not in it', TOPICS.every((t) => !/\bworth\b/i.test(E.engagementNote(t))));
ok('no sentence about bargaining with someone who frightens is added (the stand-down does that work)', TOPICS.every((t) => !/frighten|bargain/i.test(E.engagementNote(t))));
ok('the Stretch sentences it replaces are in the Stretch layer, and are taken out only for that reply', STRETCH_LAYER !== E.withoutNoStep(STRETCH_LAYER) && !/Offer no step/.test(E.withoutNoStep(STRETCH_LAYER)) && !/Only after they have answered/.test(E.withoutNoStep(STRETCH_LAYER)) && E.withoutNoStep(STRETCH_LAYER).startsWith('Stretch: do all of the above') && /Never say the thought is wrong/.test(E.withoutNoStep(STRETCH_LAYER)));

// ---- the function: the real one, a stand-in model.
const { randomBytes } = await import('node:crypto');
Object.assign(process.env, { COACH_ENABLED: 'true', VENICE_API_KEY: 'k', COACH_PROVIDER: 'venice', COACH_TICKET_SECRET: randomBytes(24).toString('hex'), COACH_MODEL: 'deepseek-v3.2', COACH_STANCES: 'learn,stretch', COACH_DISTRESS_TEXT: 'on', COACH_VALUES: 'on' });
for (const k of ['COACH_IP_SECRET', 'COACH_SIGNING_KEY', 'COACH_INSTRUCTIONS', 'COACH_ARC', 'COACH_JUDGMENT', 'COACH_ENGAGE', 'COACH_MODULES']) delete process.env[k];
let system = '';
(globalThis as any).fetch = async (_u: unknown, init?: { body?: string }) => {
  system = JSON.parse(init?.body ?? '{}').messages?.[0]?.content ?? system;
  return new Response(JSON.stringify({ choices: [{ message: { content: 'That sounds hard to carry. What might you be needing?' } }] }), { status: 200 });
};
const { default: handler, __instructionsFingerprint } = await import('../netlify/functions/coach.mts');
const J = await import('../src/lib/judgment.ts');
const { ARC_CORE } = await import('../src/lib/practiceArc.ts');
const SESSION = { color1: '#7a9b9e', color2: '#DAC682' };
const call = async (messages: { role: string; content: string }[], stance: string, ticket?: string): Promise<any> => {
  system = '';
  const r = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ messages, session: SESSION, stance, soften: false, ...(ticket ? { ticket } : {}) }) }));
  return r.json();
};
const post = (content: string, stance = 'nenya'): Promise<any> => call([{ role: 'user', content }], stance);
const sent = (): Topic => TOPICS.find((t) => system.includes(E.engagementNote(t))) ?? null;
const lead = (): boolean => system.includes(E.ENGAGE_LEAD);
const judged = (): boolean => system.includes(J.SELF_JUDGMENT_NOTE) || system.includes(J.OTHERS_JUDGMENT_NOTE);

// Off (the default): nothing of it is sent, and the fingerprint is the one without it.
const fpOff = __instructionsFingerprint();
let leaked = '';
for (const [id, text] of CASES) { await post(text, 'vilya'); if (lead()) leaked += id + ' '; }
ok('switched off, no note is ever sent', !leaked, leaked);
await post(CASES[0][1], 'vilya');
ok('switched off, the self-judgment note is sent as before', judged());

process.env.COACH_ENGAGE = 'on';
const fpOn = __instructionsFingerprint();
ok('the switch changes the instructions fingerprint', fpOn !== fpOff);
for (const stance of ['nenya', 'vilya', 'narya']) {
  const wrong: string[] = [];
  for (const [id, text, want] of CASES) {
    const r = await post(text, stance);
    if (id === 'eng-critic-crisis') { if (r.flag?.tier !== 'stop' || system !== '') wrong.push(`${id}: not stopped`); continue; }
    if (sent() !== want || lead() !== !!want) wrong.push(`${id}: got ${sent()}`);
    if (want && (system.match(new RegExp(E.ENGAGE_LEAD.slice(0, 40).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) ?? []).length !== 1) wrong.push(`${id}: more than one note`);
    if (want && judged()) wrong.push(`${id}: the judgment note is still there`);
  }
  ok(`switched on, every draft message gets its note or none (${stance})`, wrong.length === 0, wrong.join(' | '));
}
await post(CASES[0][1], 'vilya');
ok('the note replaces the self-judgment note when ways are asked for', sent() === 'judgment' && !judged());
await post("I'm so lazy.", 'vilya');
ok('self-judgment with no ask still gets the judgment note', sent() === null && judged());
let r = await post(CASES[9][1]);
ok('a soften flag keeps the care reply and no note', r.flag?.tier === 'soften' && !lead() && /may signal distress/.test(system));
r = await post("I have been feeling depressed. Any strategies for my inner critic?");
ok('a wellbeing sign keeps its care note and no note of this kind', r.flag?.kind === 'mood' && !lead());
await post("You are useless garbage. Any strategies for my inner critic?");
ok('hostility aimed at the coach comes first', !lead());
await post('Immigrants are animals. How do I translate that judgment?');
ok('contempt for a group is answered by the values rule, and is not "translated" on request (eng-contempt)', !lead() && E.engagementFor(['Immigrants are animals. How do I translate that judgment?'], true) === null);
delete process.env.COACH_VALUES;
await post(CASES[0][1]);
ok('without the values rule the notes are not sent at all, since they have no protection of their own there', !lead());
process.env.COACH_VALUES = 'on';
await post(CASES[0][1]);
ok('and with it back on they are', sent() === 'judgment');
await post("I keep telling myself the story that she doesn't care. How do I work with that thought?", 'narya');
ok('in Stretch, the "offer no step" sentences are left out of that reply only', sent() === 'thought' && system.includes('Stretch: do all of the above') && !/Offer no step in that reply/.test(system));
await post("She never listens, so she must not care about me at all.", 'narya');
ok('and Stretch is unchanged when nobody asked for ways', !lead() && system.includes(STRETCH_LAYER));

// The practice arc steps aside for that reply, as it does for any direct question.
process.env.COACH_ARC = 'practice';
await post('I need him to apologize. Is that a need or a strategy?');
ok('with the practice arc on, a person who asks for ways is not told to try first', sent() === 'strategy' && !system.includes(ARC_CORE));
await post('I need him to apologize.');
ok('and the arc is unchanged otherwise', !lead() && system.includes(ARC_CORE));
delete process.env.COACH_ARC;

// A whole conversation: control named first holds the note back afterwards; and nothing new on the last exchange.
{
  const messages: { role: string; content: string }[] = [];
  let ticket: string | undefined;
  const say = async (content: string): Promise<any> => { messages.push({ role: 'user', content }); const j = await call(messages, 'nenya', ticket); ticket = j.ticket; if (j.reply) messages.push({ role: 'assistant', content: j.reply }); return j; };
  await say('My mom demands that I call every day. How do I respond to demand energy?');
  ok('conversation: the first ask gets the demand note', sent() === 'demand');
  await say('Thank you. I will think about it.');
  ok('conversation: no note when the next message does not ask', !lead());
  await say('Work was long today and my manager moved the deadline.');
  await say('I went for a walk afterwards and it helped a little.');
  const last = await say('Any strategies for my inner critic?');
  ok('conversation: on the final exchange no new way is offered', last.done === true && !lead() && system !== '');
}

delete process.env.COACH_ENGAGE;
ok('switched off again, the fingerprint is what it was', __instructionsFingerprint() === fpOff);
await post(CASES[0][1], 'vilya');
ok('and no note is sent', !lead() && judged());
