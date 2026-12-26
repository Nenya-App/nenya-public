// COACH_SHAPE=helper (server) and VITE_COACH_SHAPE=helper (page): the writing helper takes the place of the coach's conversation. Unset means today's coach.
// Every model call here is a stub; nothing is sent anywhere.
import { randomBytes } from 'node:crypto';
import { ok } from './helpers.mts';

const { coachShape } = await import('../src/lib/coachShape.ts');
ok('unset, empty and anything unknown mean the coach as it is today', coachShape({}) === 'coach' && coachShape({ COACH_SHAPE: '' }) === 'coach' && coachShape({ COACH_SHAPE: 'on' }) === 'coach' && coachShape(undefined) === 'coach');
ok('"helper" means the helper, in any case, with spaces ignored', coachShape({ COACH_SHAPE: 'helper' }) === 'helper' && coachShape({ COACH_SHAPE: ' Helper ' }) === 'helper');
ok('the page reads its own switch (VITE_COACH_SHAPE)', coachShape({ VITE_COACH_SHAPE: 'helper' }, 'VITE_COACH_SHAPE') === 'helper' && coachShape({ COACH_SHAPE: 'helper' }, 'VITE_COACH_SHAPE') === 'coach');

process.env.COACH_ENABLED = 'true';
process.env.COACH_ABOUT_ANSWERS = 'off';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_MODEL = 'deepseek-v3.2';
process.env.COACH_FORM_CHECK = 'off';
for (const k of ['COACH_IP_SECRET', 'COACH_SIGNING_KEY', 'COACH_INSTRUCTIONS', 'COACH_VALUES', 'COACH_ARC', 'COACH_WRITING_AID', 'COACH_PICKER', 'COACH_SHAPE']) delete process.env[k];
let calls = 0;
(globalThis as any).fetch = async () => { calls++; return new Response(JSON.stringify({ choices: [{ message: { content: 'My sister told Mom and I want some space.' } }] }), { status: 200 }); };
const { default: handler } = await import('../netlify/functions/coach.mts');
const SESSION = { color1: '#7a9b9e', color2: '#DAC682' };
const post = async (extra: Record<string, unknown>) => {
  calls = 0;
  const r = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ session: SESSION, messages: [{ role: 'user', content: 'my sister told my mom about my messages' }], ...extra }) }), { ip: '203.0.113.7' });
  return { status: r.status, body: (await r.json()) as any };
};
const modes = async () => (await handler(new Request('https://nenya.biz/api/coach?modes'), { ip: '203.0.113.7' }).then((r) => r.json())) as any;

// Unset: the coach answers as before.
const before = await post({});
ok('with the switch unset, a chat message is answered as today', before.status === 200 && calls >= 1);
ok('with the switch unset, the page is told the coach shape', (await modes()).shape === 'coach');

process.env.COACH_SHAPE = 'helper';
const chat = await post({});
ok('with the helper on, a chat message sent straight to the server is refused and no AI is called', chat.status === 400 && chat.body.error === 'shape' && calls === 0);
const sealed = await post({ sealed: 'attest' });
ok('encrypted chat is refused and no AI is called', sealed.status === 400 && sealed.body.error === 'shape' && calls === 0);
for (const action of ['summary', 'receipt']) {
  const r = await post({ action });
  ok(`"${action}" is refused and no AI is called`, r.status === 400 && r.body.error === 'shape' && calls === 0);
}
const stance = await post({ stance: 'vilya' });
ok('a request that picks a stance (Learn or Stretch) is refused and no AI is called', stance.status === 400 && stance.body.error === 'shape' && calls === 0);
ok('the page is told the helper shape', (await modes()).shape === 'helper');
const draft = await post({ aid: 'draft' });
ok('a draft request is the one thing still accepted, without the old writing-aid switch', draft.status === 200 && draft.body.draft === true && calls >= 1);
