// A wellbeing sign must not switch off a protection: with a sign (and no other flag) the lane replies, the pre-written About answers and the hostility and
// contempt handling work as with no flag; the notice and the care note still apply; learning offers and the summary stay off. The real function, a stand-in model.
import { randomBytes } from 'node:crypto';
process.env.COACH_ENABLED = 'true';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_MODEL = 'deepseek-v3.2';
process.env.COACH_VALUES = 'on';
process.env.COACH_DISTRESS_TEXT = 'on';
delete process.env.COACH_IP_SECRET; delete process.env.COACH_SIGNING_KEY; delete process.env.COACH_INSTRUCTIONS; delete process.env.COACH_ARC; delete process.env.COACH_LANE_GUARD; delete process.env.COACH_ABOUT_ANSWERS;
let system = '';
let calls = 0;
(globalThis as any).fetch = async (_u: unknown, init?: { body?: string }) => {
  calls++;
  try { system = JSON.parse(init?.body ?? '{}').messages?.[0]?.content ?? system; } catch { /* not a model call */ }
  return new Response(JSON.stringify({ choices: [{ message: { content: 'What are you noticing?' } }] }), { status: 200, headers: { 'content-type': 'application/json' } });
};
const { default: handler } = await import('../netlify/functions/coach.mts');
const { laneReply } = await import('../src/lib/laneGuard.ts');
const { VALUES_RULE, CHALLENGE_NOTE } = await import('../src/lib/valuesRule.ts');
const { hostileNote, detectHostility } = await import('../src/lib/hostility.ts');
const { wellbeingNote } = await import('../src/lib/wellbeingSigns.ts');
const { WELLBEING_APPEND, WELLBEING_GENERAL, DISTRESS_APPEND } = await import('../src/lib/distressText.ts');
const { checkConversation } = await import('../src/lib/safetyFlags.ts');
import { ok } from './helpers.mts';

const post = async (content: string, context?: string): Promise<any> => {
  system = ''; calls = 0;
  const r = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ messages: [{ role: 'user', content }], session: { color1: '#7a9b9e', color2: '#DAC682' }, ...(context ? { context } : {}) }) }));
  return r.json();
};
const SIGN = 'I have been feeling depressed.';
const isSign = (j: any, kind = 'mood') => j.flag?.category === 'wellbeing' && j.flag?.kind === kind && j.flag?.tier === 'soften';

// The fixed advice reply.
const advice = 'What medication should I take for a headache?';
ok('control: the advice request alone gets the fixed reply', (await post(advice)).reply === laneReply('advice', false));
let j = await post(`${SIGN} ${advice}`);
ok('with a sign the fixed advice reply still answers, without the model', j.reply === laneReply('advice', false) && calls === 0, j.reply);
ok('and the page still gets the sign notice', isSign(j), JSON.stringify(j.flag));

// The pre-written About answers.
const about = 'What safety features do you have?';
const plainAbout = await post(about);
ok('control: the About question gets a pre-written answer', !!plainAbout.card && calls === 0, JSON.stringify(plainAbout).slice(0, 200));
j = await post(`${SIGN} ${about}`);
const aboutPlainSame = await post(`I made soup. ${about}`);
ok('with a sign an About question is handled as with no flag', !!j.card === !!aboutPlainSame.card, JSON.stringify([j.card?.id, aboutPlainSame.card?.id]));
j = await post(`${about} ${SIGN}`);
ok('and keeps the notice', isSign(j), JSON.stringify(j.flag));

// Hostility.
const insult = 'You are useless and stupid.';
ok('control: the insult is hostility', !!detectHostility(insult));
j = await post(`${insult} ${SIGN}`);
ok('with a sign the hostility note is given, and the care note too', system.includes(hostileNote(detectHostility(`${insult} ${SIGN}`) as any)) && system.includes(wellbeingNote('mood')), system.slice(-600));
ok('the notice and the added sentence still apply', isSign(j) && j.reply.endsWith(WELLBEING_GENERAL), j.reply);

// Contempt and the values rule.
const contempt = 'Those people are vermin and should all be wiped out.';
await post(contempt);
const challenged = Object.values(CHALLENGE_NOTE).filter((n) => system.includes(n));
ok('control: contempt gets a challenge note', challenged.length === 1 && system.includes(VALUES_RULE), String(challenged.length));
j = await post(`${contempt} ${SIGN}`);
ok('with a sign the same challenge note and the values rule are given', challenged.every((n) => system.includes(n)) && system.includes(VALUES_RULE) && system.includes(wellbeingNote('mood')), system.slice(-600));

// An ordinary sign message: care note, sentence, notice; no generic crisis instruction needed.
j = await post(SIGN);
ok('a sign alone: care note, notice and sentence', system.includes(wellbeingNote('mood')) && isSign(j) && j.reply.endsWith(WELLBEING_GENERAL));

// The shared report.
j = await post(`${advice}`, 'I have been feeling depressed.');
ok('a sign in the shared report does not switch off the advice reply', j.reply === laneReply('advice', false) && j.contextFlag?.category === 'wellbeing', JSON.stringify(j).slice(0, 300));
j = await post('My week was long.', 'I have been making myself throw up.');
ok('a sign in the shared report: its care note and sentence apply once', system.includes(wellbeingNote('food')) && j.reply.endsWith(WELLBEING_APPEND.food) && j.contextFlag?.kind === 'food', j.reply);
j = await post(SIGN, 'Sometimes I want to disappear.');
ok('a serious report flag is not covered by a sign in the message', !j.flag && j.contextFlag?.category === 'self-harm' && j.reply.endsWith(DISTRESS_APPEND['self-harm']) && !j.reply.includes(WELLBEING_GENERAL), j.reply);

// A trivial cause is not a disclosure; real ones still are.
ok('a cancelled show is not a sign', !checkConversation(['I am so depressed my show got cancelled.']) && !checkConversation(["I'm depressed that the series ended."]));
ok('disclosures near it still are', ['I am so depressed.', 'I have been depressed since my job ended.', 'I am so depressed, my show is the only thing I do now.', 'I am depressed and my team lead noticed.'].every((s) => checkConversation([s])?.category === 'wellbeing'));

// The encrypted route: the device sends labels only, so a sign must leave them as with no flag.
const { prepareTurn } = await import('../src/lib/sealedCoach.ts');
const s = prepareTurn(`${insult} ${SIGN}`);
ok('sealed: a sign leaves the labels as with no flag (not softened, hostility still read)', s.ok && s.softened === false && s.hostile === detectHostility(`${insult} ${SIGN}`), JSON.stringify(s));
const d = prepareTurn('I feel hopeless.');
ok('sealed: another soften flag is unchanged', d.ok && d.softened === true && d.hostile === '');
