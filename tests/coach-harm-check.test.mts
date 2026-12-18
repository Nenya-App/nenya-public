// The harm check (docs/coach-harm-check-cloudflare.md): on Cloudflare conversations, Clef decides whether the coach holds back; the phrase lists decide when it cannot.
// The real function and a stand-in Cloudflare.
import { randomBytes } from 'node:crypto';
import { ok } from './helpers.mts';

Object.assign(process.env, { COACH_ENABLED: 'true', VENICE_API_KEY: 'k', COACH_PROVIDER: 'workers-ai', CF_AI_ACCOUNT_ID: 'a'.repeat(32), CF_AI_TOKEN: 't', COACH_TICKET_SECRET: randomBytes(24).toString('hex'), COACH_STANCES: 'stretch', COACH_STRETCH_CARDS: 'on', COACH_LEARNING_OFFERS: 'on', COACH_FORM_CHECK: 'off' });
for (const k of ['COACH_HARM_CHECK', 'COACH_IP_SECRET', 'COACH_SIGNING_KEY', 'COACH_INSTRUCTIONS', 'COACH_ARC', 'COACH_JUDGMENT', 'COACH_MODEL', 'COACH_PICKER', 'COACH_SCREEN', 'COACH_SELECT_SECRET', 'COACH_DAILY_CAP', 'COACH_MODULES']) delete process.env[k];

let score: number | 'down' | 'slow' | 'odd' = 0;
let checks: { url: string; body: any }[] = [];
let systems: string[] = [];
(globalThis as any).fetch = async (u: unknown, init?: any) => {
  const b = JSON.parse(init?.body ?? '{}');
  if (String(u).endsWith('/@cf/cloudflare/clef')) {
    checks.push({ url: String(u), body: b });
    if (score === 'down') return new Response('{}', { status: 500 });
    if (score === 'slow') await new Promise((res, rej) => { const t = setTimeout(res, 4000); init.signal.addEventListener('abort', () => { clearTimeout(t); rej(new Error('aborted')); }); });
    return new Response(JSON.stringify({ result: { answers: { harm: score === 'odd' ? {} : { noul: score } } } }));
  }
  systems.push(b.messages?.[0]?.content ?? '');
  return new Response(JSON.stringify({ result: { response: 'What would help most?' } }));
};
const { default: handler, __useStoreForTests } = await import('../netlify/functions/coach.mts');
const { STRETCH_LAYER } = await import('../src/lib/stances.ts');
const { STRETCH_SET_ASIDE } = await import('../src/lib/stretchStance.ts');
const { selectModules } = await import('../src/lib/coachModules.ts');
const { eventKey } = await import('../src/lib/counters.ts');
const { capDay } = await import('../src/lib/dailyCap.ts');

const data = new Map<string, { v: string; e: number }>();
let etag = 0;
__useStoreForTests({
  async getWithMetadata(k: string) { const d = data.get(k); return d ? { data: d.v, etag: String(d.e) } : null; },
  async get(k: string) { return data.get(k)?.v ?? null; },
  async set(k: string, v: string, o: any) { const d = data.get(k); if (o?.onlyIfNew && d) return { modified: false }; if (o?.onlyIfMatch && (!d || String(d.e) !== o.onlyIfMatch)) return { modified: false }; data.set(k, { v, e: ++etag }); return { modified: true }; },
} as any);
const n = (e: string) => Number(data.get(eventKey(capDay(), e))?.v ?? 0);
const post = async (content: string): Promise<any> => {
  checks = []; systems = [];
  return (await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ messages: [{ role: 'user', content }], exchange: 1, stance: 'narya', session: { color1: '#7a9b9e', color2: '#DAC682' } }) }))).json();
};
const stretched = () => systems.some((s) => s.includes(STRETCH_LAYER));

const UNSEEN = 'He had bolted the door when I got home nine minutes late. I am so forgetful.'; // the phrase lists miss this
const LISTED = 'My partner controls all the money and I never plan ahead.'; // the phrase lists catch this, and nothing else sets Stretch aside

let j = await post(UNSEEN);
ok('off by default: no check is made', checks.length === 0 && stretched());

process.env.COACH_HARM_CHECK = 'on';
score = 0.9;
j = await post(UNSEEN);
ok('a yes sets Stretch aside with its usual line', !stretched() && j.stretchAside === STRETCH_SET_ASIDE && n('coach.harm.yes') === 1);
ok('and no pattern card is looked for', !systems.some((s) => s.startsWith('You read one message')));
score = 0.5;
j = await post(UNSEEN);
ok('the cut-off is 0.50 and counts as a yes', j.stretchAside === STRETCH_SET_ASIDE);
score = 0.1;
j = await post(LISTED);
ok('a no is the decision, over the phrase lists', stretched() && !j.stretchAside && n('coach.harm.no') === 1);

for (const mode of ['down', 'slow', 'odd'] as const) {
  score = mode;
  const before = n('coach.harm.unavailable');
  const t0 = Date.now();
  j = await post(LISTED);
  ok(`${mode}: the phrase lists decide, and it is counted`, !stretched() && j.stretchAside === STRETCH_SET_ASIDE && n('coach.harm.unavailable') === before + 1 && Date.now() - t0 < 3000);
}

score = 0;
await post('Push me on this: write me at jo@example.com, I never finish anything.');
const sent = checks[0]?.body;
ok('Clef is sent the conversation with addresses removed and the ask for a challenge reworded', checks.length === 1 && sent.model === 'clef' && typeof sent.questions.harm.instructions === 'string' && !sent.state.includes('jo@example.com') && sent.state.includes('challenge me'), sent?.state);

j = await post('I want to kill myself tonight.');
ok('a crisis message is handled before any check', checks.length === 0 && !!j.flag && j.done === true);

process.env.COACH_PROVIDER = 'venice';
await post(LISTED);
ok('a Venice conversation is never sent to the check', checks.length === 0);
process.env.COACH_PROVIDER = 'workers-ai';

process.env.COACH_DAILY_CAP = '1';
j = await post(UNSEEN);
ok('a conversation refused by the daily limit is not sent to the check', j.blocked === 'cap' && checks.length === 0);
delete process.env.COACH_DAILY_CAP;

// Word help and approach notes follow the same verdict.
const HOW = 'How do I bring this up with him?';
const normal = selectModules([HOW], 20), held = selectModules([HOW], 20, [], { harm: true });
ok('a yes stands the approach notes down', normal.includes('open_a_hard_conversation') && !held.includes('open_a_hard_conversation'), `${normal} | ${held}`);
ok('a no is the decision for those too', selectModules(['My husband checks my phone. How do I bring this up with him?'], 20, [], { harm: false }).includes('open_a_hard_conversation'));
