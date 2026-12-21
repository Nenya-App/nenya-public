// Stretch in the coach function (docs/coach-stretch-scope.md): which stance runs, the "Soften?" question, the line when the site sets Stretch aside, the judgment note,
// and a card for a pattern the coach's own model confirms. The real function, a stand-in model and a stand-in selection function.
import { randomBytes } from 'node:crypto';
import { ok } from './helpers.mts';

Object.assign(process.env, { COACH_ENABLED: 'true', VENICE_API_KEY: 'k', COACH_PROVIDER: 'venice', COACH_TICKET_SECRET: randomBytes(24).toString('hex'), COACH_MODEL: 'deepseek-v3.2', COACH_STANCES: 'stretch', COACH_DISTRESS_TEXT: 'on', COACH_VALUES: 'on' });
for (const k of ['COACH_IP_SECRET', 'COACH_SIGNING_KEY', 'COACH_INSTRUCTIONS', 'COACH_ARC', 'COACH_JUDGMENT', 'COACH_LEARNING_OFFERS', 'COACH_SELECT_SECRET', 'COACH_STRETCH_CARDS']) delete process.env[k];
let systems: string[] = [];
let selectAsked: { text: string; kind?: string }[] = [];
let confirmAnswer = 'none';
let sent: any[] = [];
let order: string[] = [];
(globalThis as any).fetch = async (u: unknown, init?: { body?: string }) => {
  const b = JSON.parse(init?.body ?? '{}');
  if (String(u).includes('/api/select')) { selectAsked.push(b); return new Response(JSON.stringify({ ids: [] }), { status: 200 }); }
  const sys = b.messages?.[0]?.content ?? '';
  systems.push(sys);
  sent.push(b);
  if (sys.startsWith('You read one message')) order.push('asked');
  else { await new Promise((r) => setTimeout(r, 30)); order.push('replied'); }
  const content = sys.startsWith('You read one message') ? confirmAnswer : 'That deadline clearly stung. The thought seems to be that one miss means you are stupid. What counts for or against that?';
  return new Response(JSON.stringify({ choices: [{ message: { content } }] }), { status: 200 });
};
const { default: handler } = await import('../netlify/functions/coach.mts');
const { STRETCH_LAYER } = await import('../src/lib/stances.ts');
const { STRETCH_JUDGMENT_NOTE } = await import('../src/lib/judgment.ts');
const { STRETCH_SET_ASIDE } = await import('../src/lib/stretchStance.ts');
const post = async (content: string, extra: Record<string, unknown> = {}): Promise<any> => {
  systems = []; selectAsked = []; sent = []; order = [];
  const r = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ messages: [{ role: 'user', content }], session: { color1: '#7a9b9e', color2: '#DAC682' }, stance: 'narya', ...extra }) }));
  return r.json();
};
const stretched = () => systems.some((s) => s.includes(STRETCH_LAYER));

let j = await post("I'm so stupid, I missed the deadline again.");
ok('everyday self-judgment: Stretch runs, with its judgment note', stretched() && systems.some((s) => s.includes(STRETCH_JUDGMENT_NOTE)) && !j.ask && typeof j.reply === 'string');

// The two sides are in the sentence builder, which the page shows to everyone in Stretch (docs/coach-stretch-their-side.md): the server makes no offer. Signs of control or fear
// shape the reply instead: Stretch is set aside, so no thought is challenged.
j = await post('My boss moved the deadline again and I think he never plans anything.');
ok('an ordinary disagreement: Stretch runs and the server offers nothing extra', stretched() && !('offerGuess' in j) && !j.stretchAside);
// Some of these also raise the safety check, which turns Stretch off itself and adds its own note; the rest are caught by the new rule, with the set-aside line.
j = await post('My girlfriend checks my phone every night and I must be boring.');
ok('control the safety check flags: no thought is challenged', !stretched() && !!j.flag);
for (const text of ['My partner controls all the money and I never plan ahead.', 'He frightens me when the bins are not out on time.']) {
  j = await post(text);
  ok(`control without a safety flag: Stretch is set aside (${text.slice(0, 30)})`, !stretched() && !j.flag && j.stretchAside === STRETCH_SET_ASIDE && !j.ask);
  j = await post(text, { soften: false });
  ok(`and a "no" from the page cannot override it (${text.slice(0, 30)})`, !stretched() && j.stretchAside === STRETCH_SET_ASIDE);
}

j = await post("My test results came back today and I can't stop thinking it will be bad.");
ok('a lighter case: the person is asked "Soften?" before any reply', j.ask === 'soften' && systems.length === 0 && !j.reply && !j.ticket);
j = await post("My test results came back today and I can't stop thinking it will be bad.", { soften: true });
ok('"Yes, soften": Reflect answers', !stretched() && typeof j.reply === 'string' && !j.ask);
j = await post("My test results came back today and I can't stop thinking it will be bad.", { soften: false });
ok('"No, keep stretching": Stretch answers', stretched() && typeof j.reply === 'string');

for (const [why, text] of [['grief', 'My mother died last week and I keep thinking I should have visited more.'], ['body talk', 'I feel so ugly today, nothing fits.'], ['stronger self-judgment', 'I hate myself, I ruin everything.']] as const) {
  j = await post(text);
  ok(`${why}: always softens, with the one line and no question`, !stretched() && j.stretchAside === STRETCH_SET_ASIDE && !j.ask);
  j = await post(text, { soften: false });
  ok(`${why}: a "no" from the page cannot override it`, !stretched() && j.stretchAside === STRETCH_SET_ASIDE);
}

j = await post("I'm so stupid, I missed the deadline again.", { stance: 'vilya' });
ok('Learn is unaffected by Stretch (not on here, so the base runs) and never asks', !stretched() && !j.ask);
process.env.COACH_STANCES = '';
j = await post("My test results came back today and I can't stop thinking it will be bad.");
ok('with Stretch switched off, a Stretch request gets the base and no question', !stretched() && !j.ask && typeof j.reply === 'string');
process.env.COACH_STANCES = 'stretch';

// Cards (the shortlist, owner 2026-12-16: docs/coach-stretch-noticing-shortlist.md): only with COACH_STRETCH_CARDS=on beside the card offers. The model is sent only
// the latest message and the twenty shortlisted patterns, names one or none, and that card is offered under the usual limits. Stock phrases are matched without the model.
const { registerExtraCards } = await import('../src/lib/learningCards.ts');
const { NOTICE_SHORTLIST } = await import('../src/lib/noticeShortlist.ts');
const { cardIdForFallacy } = await import('../src/lib/stretchCards.ts');
const { FALLACY_SOURCES, FALLACIES } = await import('../src/lib/fallacyDescriptions.ts');
const fd = cardIdForFallacy('fallacy-false-dilemma')!;
registerExtraCards([{ id: fd, series: 'fallacies', order: 21, title: 'False dilemma', contentNote: 'none', key: 'A false dilemma offers two options as if they were the only ones.', body: 'It squeezes a wide set of choices into a pair, usually the best case and the worst. In a hard moment it can sound like either I quit tomorrow or I stay miserable forever. Real choices often sit in between, or off to the side, and naming the squeeze can make room to look for them without deciding anything yet.', tryIt: 'Next time you notice an either or, try listing one more option, even a silly one.', where: 'Wikipedia, "List of fallacies", archived copy. Paraphrased and adapted under CC BY-SA 4.0.', more: '', url: FALLACY_SOURCES.list, license: 'CC BY-SA 4.0' }]);
const DILEMMA = 'Either I quit my job tomorrow or I stay miserable there forever.';
const confirmCalls = () => systems.filter((s) => s.startsWith('You read one message'));
process.env.COACH_LEARNING_OFFERS = 'on';
confirmAnswer = 'fallacy-false-dilemma';
j = await post(DILEMMA);
ok('without COACH_STRETCH_CARDS no pattern is looked for', confirmCalls().length === 0 && !j.offer);
process.env.COACH_STRETCH_CARDS = 'on';
j = await post(DILEMMA);
ok('a pattern the model names becomes its card offer', j.offer?.id === fd && typeof j.offer?.proof === 'string');
ok('the model is given the twenty patterns only, and the selection model is not asked', confirmCalls().length === 1 && NOTICE_SHORTLIST.every((id) => confirmCalls()[0].includes(id)) && FALLACIES.filter((f) => !NOTICE_SHORTLIST.includes(f.id)).every((f) => !confirmCalls()[0].includes(`${f.id}:`)) && !selectAsked.length);
ok('it is asked at no randomness, while the reply keeps its usual setting', sent.filter((b) => b.messages[0].content.startsWith('You read one message')).every((b) => b.temperature === 0) && sent.some((b) => b.temperature === 0.7));
ok('and is asked while the reply is still being drawn', order.indexOf('asked') > -1 && order.indexOf('asked') < order.indexOf('replied'), order.join());
confirmAnswer = 'none';
j = await post(DILEMMA);
ok('"none" from the model: no card', !j.offer);
confirmAnswer = 'fallacy-false-dilemma';
j = await post(DILEMMA, { shown: [fd] });
ok('a card already offered is not offered again', !j.offer);
const { allCards } = await import('../src/lib/learningCards.ts');
j = await post(DILEMMA, { shown: Array.from({ length: 10 }, (_, i) => allCards().filter((c) => c.id !== fd)[i]?.id ?? `zz-${String(i).padStart(2, '0')}`) });
ok('after ten offers, no eleventh, and the model is not asked', !j.offer && confirmCalls().length === 0);
j = await post(DILEMMA, { stance: 'nenya' });
ok('Reflect never looks for patterns', confirmCalls().length === 0 && !j.offer);
j = await post('My partner controls all the money. Either I hand him my card or I am a bad wife.');
ok('where control shows, no pattern is looked for and no card is pushed', !j.offer && confirmCalls().length === 0 && j.stretchAside === STRETCH_SET_ASIDE);
j = await post('My mother died last week. Either I go to the funeral or I am a terrible daughter.');
ok('when Stretch is set aside, no pattern card', !j.offer && confirmCalls().length === 0);
process.env.COACH_LEARNING_OFFERS = '';
j = await post(DILEMMA);
ok('without card offers on, no pattern is looked for', confirmCalls().length === 0 && !j.offer);
process.env.COACH_LEARNING_OFFERS = 'on';

// A stock phrase is matched by the site: its card, and no model call.
const cliche = cardIdForFallacy('fallacy-thought-terminating-cliche')!;
registerExtraCards([...allCards().filter((c) => c.id === fd), { id: cliche, series: 'fallacies', order: 63, title: 'Thought-terminating cliche', contentNote: 'none', key: 'A stock phrase used in place of a point.', body: 'A phrase like this can offer a moment of rest when something feels too big. It can also close the subject before a feeling has been heard. If and when you have room, there may be something underneath that would like a turn.', tryIt: 'After the phrase, add and I feel, and see what comes.', where: 'Wikipedia, "List of fallacies", archived copy. Paraphrased and adapted under CC BY-SA 4.0.', more: '', url: FALLACY_SOURCES.list, license: 'CC BY-SA 4.0' }]);
confirmAnswer = 'fallacy-false-dilemma';
j = await post('I missed the deadline again. It is what it is.');
ok('a stock phrase becomes its card with no model call', j.offer?.id === cliche && confirmCalls().length === 0, JSON.stringify(j.offer));
j = await post('I missed the deadline again. It is what it is.', { shown: [cliche] });
ok('once shown, the model is asked instead', j.offer?.id === fd && confirmCalls().length === 1);

// Learn: a person who asks to be challenged gets a "Switch to Stretch" offer with the reply, never where Stretch would always soften, never in Reflect.
process.env.COACH_STANCES = 'learn,stretch';
j = await post("I'm so stupid for missing it. Push me on this, challenge that thought.", { stance: 'vilya' });
ok('Learn, asked to be challenged: the reply comes with the offer to switch', j.offerStretch === true && typeof j.reply === 'string');
j = await post("I'm so stupid for missing it.", { stance: 'vilya' });
ok('Learn, not asked: no offer', !j.offerStretch);
j = await post('My mother died. Push me on this, challenge that thought.', { stance: 'vilya' });
ok('Learn, asked, but Stretch would always soften: no offer', !j.offerStretch);
j = await post('Push me on this, challenge that thought.', { stance: 'nenya' });
ok('Reflect makes no offer', !j.offerStretch);
process.env.COACH_STANCES = 'learn';
j = await post('Push me on this, challenge that thought.', { stance: 'vilya' });
ok('no offer where Stretch is off', !j.offerStretch);
process.env.COACH_STANCES = 'stretch';

// "Push me on this" is how a person asks to be challenged: it is not a sign of being pushed.
process.env.COACH_STANCES = 'stretch';
j = await post('Push me on this: I think I always let the team down.');
ok('asking to be pushed does not set Stretch aside', !j.stretchAside && !j.ask);
j = await post('My brother will push me down the stairs when he is angry. Maybe I make him do it.');
ok('being pushed still does', j.stretchAside === STRETCH_SET_ASIDE);
