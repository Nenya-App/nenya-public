// The writing aid beside the coach (off by default). Version A uses no AI; version B (added in its own commit) asks the model for one draft.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const { writingAidMode } = await import('../src/lib/writingAid.ts');
const demo = readFileSync('src/coach/CoachDemo.tsx', 'utf8');
const builder = readFileSync('src/coach/SentenceBuilder.tsx', 'utf8');

ok('off by default: no setting, an empty one and anything unknown all mean off', writingAidMode({}) === 'off' && writingAidMode({ VITE_WRITING_AID: '' }) === 'off' && writingAidMode({ VITE_WRITING_AID: 'on' }) === 'off' && writingAidMode(undefined) === 'off');
ok('"a" and "b" pick the versions, in any case', writingAidMode({ VITE_WRITING_AID: 'a' }) === 'a' && writingAidMode({ VITE_WRITING_AID: ' B ' }) === 'b');
ok('the coach page asks for the mode once and shows the builder for version A (and for Stretch, as before)', /writingAidMode\(/.test(demo) && /aidMode === 'a'/.test(demo));
ok('the builder is shown in place of the word panel in exactly the same place for both', (demo.match(/builderShown/g) ?? []).length >= 2 && !/stretchAvailable && stance === 'narya' && \(/.test(demo.replace(/const builderShown[^\n]*\n/, '')));
ok('version A sends nothing: the builder imports no service and makes no request', !/coachService|fetch\(|XMLHttpRequest|sendBeacon/.test(builder));
ok('version A does not count toward the five exchanges: using a sentence only edits the message box', /onUse=\{\(sentence\) => \{\s*const next = addSentenceToDraft\(draft, sentence, MAX_CHARS\);\s*if \(next === null\) return false;\s*setDraft\(next\);\s*return true;/.test(demo));

// ---- Version B: one drafted sentence from the model, through the coach's own route (so the same checks, limits and ticket apply). Every model call here is a stub; nothing is sent anywhere.
import { randomBytes } from 'node:crypto';
process.env.COACH_ENABLED = 'true';
process.env.COACH_ABOUT_ANSWERS = 'off';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_MODEL = 'deepseek-v3.2';
process.env.COACH_FORM_CHECK = 'off';
for (const k of ['COACH_IP_SECRET', 'COACH_SIGNING_KEY', 'COACH_INSTRUCTIONS', 'COACH_VALUES', 'COACH_ARC', 'COACH_WRITING_AID']) delete process.env[k];
let calls: any[] = [];
let modelSays = 'When the dishes pile up and I am not asked, I feel resentful, and I need some shared effort. Would you be willing to do them tonight?';
(globalThis as any).fetch = async (_u: string, init: any) => { calls.push(JSON.parse(init.body).messages); return new Response(JSON.stringify({ choices: [{ message: { content: modelSays } }] }), { status: 200 }); };
const { default: handler } = await import('../netlify/functions/coach.mts');
const SESSION = { color1: '#7a9b9e', color2: '#DAC682' };
const post = async (messages: any[], extra: Record<string, unknown> = {}, ticket?: string) => {
  calls = [];
  const r = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ messages, session: SESSION, ...(ticket ? { ticket } : {}), ...extra }) }), { ip: '203.0.113.7' });
  return { status: r.status, body: (await r.json()) as any };
};
const rough = [{ role: 'user', content: 'my roommate never does the dishes and I am sick of it' }];

// Off on the server: a draft request is refused and the model is not called.
const off = await post(rough, { aid: 'draft' });
ok('with the switch off on the server, a draft is refused and the model is never called', off.status === 400 && off.body.error === 'aid' && calls.length === 0);

process.env.COACH_WRITING_AID = 'b';
const one = await post(rough, { aid: 'draft' });
ok('with the switch on, one call to the model returns one draft and a ticket for the conversation', one.status === 200 && calls.length === 1 && typeof one.body.reply === 'string' && one.body.draft === true && typeof one.body.ticket === 'string');
ok('the draft uses its own instruction (one sentence, first person, nothing added), not the coach\'s', /one sentence/i.test(calls[0][0].content) && /first person/i.test(calls[0][0].content) && !/You are the Nenya coach/.test(calls[0][0].content));
ok('the draft counts as an exchange: turn 1 of 5 is used', one.body.turn === 1 && one.body.done === false);
const next = await post([...rough, { role: 'assistant', content: one.body.reply }, { role: 'user', content: 'I would say that, thank you' }], {}, one.body.ticket);
ok('the next coach message carries on from that ticket as exchange 2', next.status === 200 && next.body.turn === 2);

// A draft is never made when the crisis check trips.
calls = [];
const stop = await post([{ role: 'user', content: 'I want to kill myself' }], { aid: 'draft' });
ok('a stop-level message gets no draft: the conversation ends with the notice, and the model is not called', stop.status === 200 && stop.body.done === true && stop.body.flag?.tier === 'stop' && calls.length === 0 && !stop.body.reply);
const soft = await post([{ role: 'user', content: 'I cut myself last night' }], { aid: 'draft' });
ok('a softer flag gets no draft either: the notice is shown, the model is not called, and no exchange is used', soft.status === 200 && !!soft.body.flag && !soft.body.reply && soft.body.refused === 'care' && calls.length === 0);
const sign = await post([{ role: 'user', content: 'I feel hopeless and worthless' }], { aid: 'draft' });
ok('a distress sign gets no draft', sign.status === 200 && !sign.body.reply && sign.body.refused === 'care' && calls.length === 0);

// What comes back is shaped.
modelSays = '"I feel tired.\n\nAlso here is more advice about your whole life, which goes on and on and on. ' + 'x'.repeat(600) + '"';
const long = await post(rough, { aid: 'draft' });
ok('a long or untidy answer is trimmed to one line and a short length', long.status === 200 && !/\n/.test(long.body.reply) && long.body.reply.length <= 300 && !/^["']/.test(long.body.reply));
modelSays = '';
const empty = await post(rough, { aid: 'draft' });
ok('an empty answer is a plain failure, not a blank draft', empty.status === 502);
modelSays = 'ok';

// The fifth exchange is never a draft: it would end the conversation with the draft unsendable.
modelSays = 'I hear that.';
const history: any[] = [];
let held: string | undefined;
for (let t = 1; t <= 4; t++) {
  history.push({ role: 'user', content: `the dishes again, day ${t} of this week` });
  const r = await post(history, {}, held);
  history.push({ role: 'assistant', content: r.body.reply });
  held = r.body.ticket;
}
history.push({ role: 'user', content: 'help me say it to my roommate' });
const fifth = await post(history, { aid: 'draft' }, held);
ok('a draft asked for as the fifth exchange is refused, and the model is not called', fifth.status === 400 && fifth.body.error === 'turns' && calls.length === 0);
ok('the fifth exchange can still be sent as a message', (await post(history, {}, held)).status === 200);
ok('the page turns the draft button off when one exchange is left', /charged >= MAX_TURNS - 1\} onClick=\{\(\) => void send\(softenChoice, false, true\)\}/.test(demo));

// The page: the button, the words beside it, and the switch.
ok('the page shows the draft button only for version B, saying it uses one of the five exchanges and that the words are an AI\'s suggestion', /aidMode === 'b'/.test(demo) && /Draft one sentence/.test(demo) && /uses one of your \{MAX_TURNS\} exchanges/.test(demo) && /written by an AI/.test(demo));
ok('the page sends aid: "draft" only from that button', (demo.match(/aid: 'draft'/g) ?? []).length === 1);
ok('a draft is put in the message box to edit, never sent by itself', /asDraft && data\.reply \? data\.reply : ''/.test(demo));
