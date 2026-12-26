// The writing helper uses one standard AI model: never one labelled "uncensored", and no choice of service. Every model call here is a stub.
import { randomBytes } from 'node:crypto';
import { ok } from './helpers.mts';

const { helperModelProblem } = await import('../src/lib/helperModel.ts');
const { pickerOn, offeredProviders } = await import('../src/lib/coachProvider.ts');
ok('a model labelled "uncensored" is a problem, in any case and in any id', helperModelProblem('e2ee-gemma-4-26b-a4b-uncensored-p') === 'uncensored' && helperModelProblem('Foo-UNCENSORED-7b') === 'uncensored' && helperModelProblem('x-abliterated') === 'uncensored' && helperModelProblem('x-unfiltered') === 'uncensored');
ok('Cloudflare\'s standard Gemma is not', helperModelProblem('@cf/google/gemma-4-26b-a4b-it') === null && helperModelProblem('deepseek-v3.2') === null);
ok('with the helper on, the picker is off and one service only is offered, whatever COACH_PICKER says', pickerOn({ COACH_SHAPE: 'helper', COACH_PICKER: 'on' }) === false && offeredProviders({ COACH_SHAPE: 'helper', COACH_PICKER: 'on', COACH_PROVIDER: 'workers-ai' } as any).length === 1);
ok('without the helper the picker works as before', pickerOn({ COACH_PICKER: 'on' }) === true);

process.env.COACH_ENABLED = 'true';
process.env.COACH_ABOUT_ANSWERS = 'off';
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_FORM_CHECK = 'off';
process.env.COACH_SHAPE = 'helper';
for (const k of ['COACH_IP_SECRET', 'COACH_SIGNING_KEY', 'COACH_INSTRUCTIONS', 'COACH_VALUES', 'COACH_ARC', 'COACH_WRITING_AID', 'COACH_PICKER', 'COACH_MODEL', 'COACH_PROVIDER']) delete process.env[k];
let calls = 0;
(globalThis as any).fetch = async () => { calls++; return new Response(JSON.stringify({ result: { choices: [{ message: { content: 'My sister told Mom and I am hurt.' } }] }, choices: [{ message: { content: 'My sister told Mom and I am hurt.' } }] }), { status: 200 }); };
const { default: handler } = await import('../netlify/functions/coach.mts');
const SESSION = { color1: '#7a9b9e', color2: '#DAC682' };
const ask = async (extra: Record<string, unknown> = {}) => {
  calls = 0;
  const r = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ session: SESSION, aid: 'draft', messages: [{ role: 'user', content: 'my sister told my mom, I am hurt' }], ...extra }) }), { ip: '203.0.113.7' });
  return { status: r.status, body: (await r.json()) as any, calls };
};

// Venice with its default model, which is labelled uncensored: the helper will not start.
process.env.VENICE_API_KEY = 'k';
const venice = await ask();
ok('on Venice with its default (uncensored-labelled) model, the helper stops with a plain error and no model is called', venice.status === 503 && venice.body.error === 'helper-model' && venice.calls === 0);
process.env.COACH_MODEL = 'some-uncensored-model';
ok('an uncensored model set by hand is refused too', (await ask()).body.error === 'helper-model');
process.env.COACH_MODEL = 'deepseek-v3.2';
ok('a standard model starts', (await ask()).body.draft === true);
delete process.env.COACH_MODEL;

// Workers AI with its default Gemma: starts.
process.env.COACH_PROVIDER = 'workers-ai';
process.env.CF_AI_ACCOUNT_ID = 'a'.repeat(32);
process.env.CF_AI_TOKEN = 't';
const cf = await ask();
ok('on Workers AI with the standard Gemma, it starts', cf.status === 200 && cf.body.draft === true && cf.calls >= 1);
process.env.COACH_PICKER = 'on';
process.env.COACH_PROVIDER = 'workers-ai';
const picked = await ask({ session: { ...SESSION, provider: 'venice' } });
ok('a visitor cannot choose another service: a provider sent by the page is ignored', picked.status === 200 && picked.body.draft === true);
const modes = (await handler(new Request('https://nenya.biz/api/coach?modes'), { ip: '203.0.113.7' }).then((r) => r.json())) as any;
ok('the page is told there is no choice', modes.picker === false && modes.providers.length === 1);
const page = (await import('node:fs')).readFileSync('src/lib/helperClient.ts', 'utf8');
ok('the page shows a plain notice for the model problem', /helper-model/.test(page) && /model/.test((await import('node:fs')).readFileSync('src/coach/WritingHelper.tsx', 'utf8')));
