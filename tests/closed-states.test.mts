// A list of closed states for the writing helper and a separate one for the later conversation, both empty by default. The state is what the host (Netlify) says; it is a rough guess.
// An unknown state counts as closed whenever a list has anything in it.
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { ok } from './helpers.mts';

const { parseStateList, stateOf, stateClosed } = await import('../src/lib/closedStates.ts');
const geo = (state?: string, country = 'US') => ({ country: { code: country }, ...(state ? { subdivision: { code: state, name: 'x' } } : {}) });

ok('a list is read from letters and commas, in any case, with "US-" allowed', JSON.stringify(parseStateList(' co, NY ,us-wa')) === JSON.stringify(['CO', 'NY', 'WA']));
ok('junk in a list is dropped, not guessed at', JSON.stringify(parseStateList('CO;<b>,,NEWYORK,12')) === '[]' && parseStateList(undefined).length === 0 && parseStateList('').length === 0);
ok('the state is the host\'s subdivision code, with "US-" taken off', stateOf(geo('CO')) === 'CO' && stateOf(geo('US-ny')) === 'NY' && stateOf(geo()) === null && stateOf(undefined) === null);
ok('only a two-letter code is ever read', stateOf({ country: { code: 'US' }, subdivision: { code: '<script>' } }) === null);
ok('an empty list closes nothing, even for an unknown state', stateClosed([], geo('CO')) === 'open' && stateClosed([], geo()) === 'open' && stateClosed([], undefined) === 'open');
ok('a listed state is closed and another is open', stateClosed(['CO'], geo('CO')) === 'closed' && stateClosed(['CO'], geo('TX')) === 'open');
ok('an unknown state is closed whenever the list has anything in it', stateClosed(['CO'], geo()) === 'closed' && stateClosed(['CO'], undefined) === 'closed');

process.env.COACH_ENABLED = 'true';
process.env.COACH_ABOUT_ANSWERS = 'off';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_MODEL = 'deepseek-v3.2';
process.env.COACH_FORM_CHECK = 'off';
for (const k of ['COACH_IP_SECRET', 'COACH_SIGNING_KEY', 'COACH_WRITING_AID', 'COACH_PICKER', 'COACH_HELPER_CLOSED_STATES', 'COACH_CHAT_CLOSED_STATES', 'COACH_OWNER_TOKEN_HASH']) delete process.env[k];
let calls = 0;
(globalThis as any).fetch = async () => { calls++; return new Response(JSON.stringify({ choices: [{ message: { content: 'My sister read my messages and told our mom.' } }] }), { status: 200 }); };
const { default: handler } = await import('../netlify/functions/coach.mts');
const post = async (g: unknown, body: Record<string, unknown>) => {
  calls = 0;
  const r = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ session: { color1: '#7a9b9e', color2: '#DAC682' }, messages: [{ role: 'user', content: 'my sister read my messages and told our mom' }], ...body }) }), { ip: '203.0.113.7', geo: g } as any);
  return { status: r.status, body: (await r.json()) as any, calls };
};
const region = async (g: unknown) => (await handler(new Request('https://nenya.biz/api/coach?region'), { geo: g } as any).then((r) => r.json())) as any;

process.env.COACH_SHAPE = 'helper';
ok('with both lists empty, every state is open and the answer to the page carries nothing new', (await post(geo('CO'), { aid: 'draft' })).status === 200 && (await region(geo('CO'))).stateOpen === undefined);
process.env.COACH_HELPER_CLOSED_STATES = 'CO';
const closed = await post(geo('CO'), { aid: 'draft' });
ok('a made-up Colorado connection is refused before anything is read or sent', closed.status === 403 && closed.body.error === 'state' && closed.calls === 0);
ok('another state is open', (await post(geo('TX'), { aid: 'draft' })).status === 200);
ok('a connection with no state is closed while the list has anything in it', (await post(geo(), { aid: 'draft' })).status === 403);
const info = await region(geo('CO'));
ok('the page is told the helper is closed here, and the state goes back only to the visitor\'s own page', info.stateOpen === false && info.state === 'CO' && info.allowed === true);
process.env.COACH_CHAT_CLOSED_STATES = 'NY';
ok('the later conversation has its own list: New York is open for the helper while Colorado stays closed', (await post(geo('NY'), { aid: 'draft' })).status === 200 && (await post(geo('CO'), { aid: 'draft' })).status === 403);
delete process.env.COACH_SHAPE;
const chat = await post(geo('NY'), {});
ok('with the coach shape, the conversation\'s list applies: New York is closed and Colorado is not', chat.status === 403 && chat.body.error === 'state' && (await post(geo('CO'), {})).status === 200);

const gate = readFileSync('src/coach/RegionGate.tsx', 'utf8');
const notice = readFileSync('src/coach/StateNotice.tsx', 'utf8');
ok('the page shows a notice with the crisis lines when the state is closed, and says location is only a rough guess', /stateOpen === false/.test(gate) && /StateNotice/.test(gate) && /href="tel:988"/.test(notice) && /href="sms:988"/.test(notice) && /roughly/.test(notice));
ok('the owner\'s token passes the state check as it passes the country check', /isOwner\(req\)/.test(readFileSync('netlify/functions/coach.mts', 'utf8').slice(readFileSync('netlify/functions/coach.mts', 'utf8').indexOf("'state'") - 400, readFileSync('netlify/functions/coach.mts', 'utf8').indexOf("'state'") + 100)));
