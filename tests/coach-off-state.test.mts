// When the coach is switched off, the page says so before anyone writes a message, and the way to the crisis lines stays on that screen.
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_MODEL = 'deepseek-v3.2';
process.env.COACH_FORM_CHECK = 'off';
delete process.env.COACH_IP_SECRET; delete process.env.COACH_SIGNING_KEY; delete process.env.COACH_OWNER_TOKEN_HASH;
let modelCalls = 0;
(globalThis as any).fetch = async () => {
  modelCalls++;
  return new Response(JSON.stringify({ choices: [{ message: { content: 'What need might be behind it?' } }] }), { status: 200 });
};
const { default: handler } = await import('../netlify/functions/coach.mts');
import { ok } from './helpers.mts';

const region = (geo?: { country?: { code?: string } }) => handler(new Request('https://nenya.biz/api/coach?region', { method: 'GET' }), { geo });
const US = { country: { code: 'US' } };

{
  process.env.COACH_ENABLED = 'false';
  const off = await (await region(US)).json();
  ok('with the coach off, the page\'s first check says so', off.enabled === false);
  const unset = (() => { delete process.env.COACH_ENABLED; return region(US); })();
  ok('with the setting missing, the coach counts as off', (await (await unset).json()).enabled === false);
  process.env.COACH_ENABLED = 'true';
  const on = await (await region(US)).json();
  ok('with the coach on, the check says it is on', on.enabled === true && on.allowed === true);
  ok('the check still carries nothing else about the visitor', Object.keys(on).sort().join() === 'allowed,country,enabled');
}

{
  process.env.COACH_ENABLED = 'false';
  modelCalls = 0;
  const res = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ messages: [{ role: 'user', content: 'hi' }], session: { color1: '#7a9b9e', color2: '#DAC682' } }) }), { geo: US });
  ok('a message sent to an off coach is still refused, and the model is never called', res.status === 503 && modelCalls === 0);
}

const gate = readFileSync('src/coach/RegionGate.tsx', 'utf8');
const notice = readFileSync('src/coach/CoachOffNotice.tsx', 'utf8');
ok('the gate shows the off notice when the server says the coach is off', /enabled === false/.test(gate) && /<CoachOffNotice/.test(gate));
ok('the off notice comes before the region notice, so nobody is told about a country when the coach is off for everyone', gate.indexOf("kind: 'off'") !== -1 && gate.indexOf("state.kind === 'off'") < gate.indexOf("state.kind === 'denied'"));
ok('a failed check still lets the page continue, as before', /\.catch\(\(\) => on && setState\(\{ kind: 'allowed' \}\)\)/.test(gate));
ok('the notice says the coach is off, that nothing typed would be sent, and points to the breathing tool', /The coach is switched off right now/.test(notice) && /Nothing you could type here would be sent/.test(notice) && /Open the breathing tool/.test(notice));
ok('the notice keeps the crisis line on the screen', /988/.test(notice) && /local emergency number/.test(notice));
ok('the notice reads as a page of its own, with the heading focused for screen readers', /headingRef\.current\?\.focus/.test(notice) && /<h1/.test(notice));
ok('both ways into the coach still go through the gate', /<RegionGate/.test(readFileSync('src/coach/CoachPage.tsx', 'utf8')) && /<RegionGate/.test(readFileSync('src/app/App.tsx', 'utf8')));
