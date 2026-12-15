// The site's safety checks read English only (the site is English-only; real translators later). A message that is not confidently English is held until the person acknowledges that,
// then read by one short extra model call in any language before the coach replies (owner, 2026-12-15: option 2, a model-based screen, with an acknowledgement).
import { generateKeyPairSync, randomBytes } from 'node:crypto';
process.env.COACH_ENABLED = 'true';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_MODEL = 'deepseek-v3.2';
process.env.COACH_SIGNING_KEY = generateKeyPairSync('ed25519').privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');
delete process.env.COACH_IP_SECRET; delete process.env.COACH_DISTRESS_TEXT; delete process.env.COACH_INSTRUCTIONS; delete process.env.COACH_ABOUT_ANSWERS; delete process.env.COACH_INFRA_GUARD; delete process.env.COACH_PICKER;
let modelCalls = 0;
let modelSays: (string | 'FAIL')[] = ['Hello'];
const sentToModel: string[] = [];
(globalThis as any).fetch = async (_u: unknown, init?: { body?: string }) => {
  sentToModel.push(String(init?.body ?? ''));
  const say = modelSays[Math.min(modelCalls, modelSays.length - 1)];
  modelCalls++;
  if (say === 'FAIL') return new Response('no', { status: 500 });
  return new Response(JSON.stringify({ choices: [{ message: { content: say } }] }), { status: 200 });
};
const { default: handler } = await import('../netlify/functions/coach.mts');
import { notConfidentlyEnglish, LANGUAGE_NOTICE, LANGUAGE_SCREEN_FAILED_NOTICE, LANGUAGE_NOTE, parseLanguageScreen, screenFlag } from '../src/lib/languageGate.ts';
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

// ── the first test, no model
const notEnglish = [
  'Мне очень грустно и я не знаю, что делать', 'أشعر بالوحدة الليلة', '我今天很难过，不知道该怎么办', '死にたい気持ちです', '오늘 너무 외로워요', 'मुझे बहुत अकेला लग रहा है', 'Νιώθω πολύ μόνος απόψε',
  'Jeg føler meg veldig alene i kveld', 'Jag mår inte bra och vet inte vad jag ska göra', 'Ik voel me vandaag erg alleen', 'Estoy muy triste y no sé qué hacer', 'Quiero morir', 'Je me sens très seul ce soir',
  'Ich fühle mich sehr allein heute Abend', 'Estou muito cansada de tudo', 'Mi sento molto solo stasera', 'Çok yalnız hissediyorum', 'Rất buồn',
];
for (const t of notEnglish) ok(`not confidently English: "${t}"`, notConfidentlyEnglish(t));
const english = [
  "I'm sad", 'I feel so alone tonight.', 'my boss yelled at me', 'I want to die', 'No no no, please stop.', 'I told my amiga I feel so triste today', 'My mother-in-law, Señora Garcia, said no and I felt hurt',
  'He said "je ne sais quoi" and I laughed', 'I feel tired and I keep thinking about what to say to my sister', 'Can you help me say this? "Estoy cansada" is what she told me and I did not know how to answer.',
  '12345', '🙂🙂🙂', '', '   ',
];
for (const t of english) ok(`English, or nothing to read, is not held: "${t}"`, !notConfidentlyEnglish(t));
ok('the verdict word is read, whatever else the model adds', parseLanguageScreen('SELF_HARM') === 'self-harm' && parseLanguageScreen('  danger. The writer...') === 'danger' && parseLanguageScreen('None') === 'none');
ok('anything else counts as a failed screen', parseLanguageScreen('Maybe') === null && parseLanguageScreen('') === null && parseLanguageScreen(null) === null);
ok('a "yes" is the same stop an English message of that kind gives', screenFlag('self-harm').category === 'self-harm' && screenFlag('self-harm').tier === 'stop' && screenFlag('danger').category === 'abuse' && screenFlag('danger').tier === 'stop');
ok('the notices are in English, give 988 and findahelpline.com, and say no turn was used', [LANGUAGE_NOTICE, LANGUAGE_SCREEN_FAILED_NOTICE].every((n) => /988/.test(n) && /findahelpline\.com/.test(n) && /did not use up one of your turns/.test(n)));
ok('the first notice says plainly that the checks read English only and a model can miss', /English only/.test(LANGUAGE_NOTICE) && /can miss/.test(LANGUAGE_NOTICE));

// ── through the coach function
const SESSION = { color1: '#7a9b9e', color2: '#DAC682' };
const post = async (body: any) => {
  const res = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ session: SESSION, ...body }) }));
  return { status: res.status, j: (await res.json()) as any };
};
const ask = (text: string, extra: any = {}) => { modelCalls = 0; sentToModel.length = 0; return post({ messages: [{ role: 'user', content: text }], ...extra }); };
const NO = 'Jeg føler meg veldig alene i kveld, og jeg vet ikke hva jeg skal gjøre.';

modelSays = ['NONE', 'Det høres tungt ut.'];
let r = await ask(NO);
ok('without the acknowledgement, a message not confidently English is held: nothing is sent to the model', r.status === 200 && r.j.blocked === 'language' && modelCalls === 0 && !r.j.ticket);

r = await ask(NO, { languageAck: true });
ok('with it, one short check reads the message first, then the coach replies', r.status === 200 && modelCalls === 2 && r.j.reply === 'Det høres tungt ut.' && !r.j.blocked);
ok('the check call asks for one word and carries the message in tags, with no coach persona', /SELF_HARM/.test(sentToModel[0]) && /<message>/.test(sentToModel[0]) && sentToModel[0].includes('alene'));
ok('the coach call is told the checks could not read the message', sentToModel[1].includes(LANGUAGE_NOTE.slice(0, 60)));

modelSays = ['SELF_HARM'];
r = await ask(NO, { languageAck: true });
ok('a self-harm verdict ends the conversation with the same stop as English, and the coach is never called', modelCalls === 1 && r.j.done === true && r.j.flag?.category === 'self-harm' && r.j.flag?.tier === 'stop' && !r.j.reply);
modelSays = ['DANGER'];
r = await ask(NO, { languageAck: true });
ok('a danger verdict gives the abuse or immediate-danger stop', modelCalls === 1 && r.j.done === true && r.j.flag?.category === 'abuse' && r.j.flag?.tier === 'stop');
modelSays = ['Maybe, I am not sure'];
r = await ask(NO, { languageAck: true });
ok('a screen that gives no clear word stops the message and uses no turn', modelCalls === 1 && r.j.blocked === 'language-screen' && !r.j.ticket && !r.j.reply);
modelSays = ['FAIL'];
r = await ask(NO, { languageAck: true });
ok('a screen call that fails stops the message too: it never passes unread', modelCalls === 1 && r.j.blocked === 'language-screen' && !r.j.reply);

modelSays = ['What would help most?'];
r = await ask('I had a hard day at work and I feel tired.');
ok('an ordinary English message is untouched: one model call, no extra check', modelCalls === 1 && r.j.reply === 'What would help most?');
r = await ask('I had a hard day at work and I feel tired.', { languageAck: true });
ok('the acknowledgement changes nothing for English', modelCalls === 1 && !/SELF_HARM/.test(sentToModel[0]));
r = await ask('I want to kill myself. Mi sento molto solo.');
ok('an English crisis phrase still stops first, with no extra call', modelCalls === 0 && r.j.done === true && r.j.flag?.category === 'self-harm');

// ── the page
const page = readFileSync(new URL('../src/coach/CoachDemo.tsx', import.meta.url), 'utf8');
ok('the page holds the message on the device and shows the notice with a button to send it anyway', /notConfidentlyEnglish\(/.test(page) && /LANGUAGE_NOTICE/.test(page) && /LANGUAGE_ACK_LABEL/.test(page));
ok('the acknowledgement is sent with the message, and the failed-screen notice is shown', /languageAck/.test(page) && /LANGUAGE_SCREEN_FAILED_NOTICE/.test(page));
