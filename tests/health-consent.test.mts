// The separate consent box for health information (docs/coach-health-consent-design.md): with VITE_HEALTH_CONSENT=on the coach function refuses a request without it, before the message
// is looked at; with the switch off nothing changes. The real function, a stand-in model.
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

Object.assign(process.env, { COACH_ENABLED: 'true', VENICE_API_KEY: 'k', COACH_PROVIDER: 'venice', COACH_TICKET_SECRET: randomBytes(24).toString('hex'), COACH_MODEL: 'deepseek-v3.2', VITE_HEALTH_CONSENT: 'on' });
for (const k of ['COACH_IP_SECRET', 'COACH_SIGNING_KEY', 'COACH_STANCES', 'COACH_PICKER', 'CELL_ENABLED', 'VITE_COACH_GREENPT']) delete process.env[k];
let calls = 0;
(globalThis as any).fetch = async () => { calls++; return new Response(JSON.stringify({ choices: [{ message: { content: 'That sounds tiring. What would help?' } }] }), { status: 200 }); };
const { default: handler } = await import('../netlify/functions/coach.mts');
const { HEALTH_CONSENT_VERSION: V, consentOk } = await import('../src/lib/healthConsent.ts');
const { serverTermsDate } = await import('../src/lib/termsDate.ts');
const post = async (extra: Record<string, unknown>): Promise<{ status: number; j: any }> => {
  calls = 0;
  const r = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ messages: [{ role: 'user', content: 'My boss moved the deadline and I feel tired.' }], session: { color1: '#7a9b9e', color2: '#DAC682' }, ...extra }) }));
  return { status: r.status, j: await r.json() };
};

for (const [why, consent] of [['none', undefined], ['old wording', { version: '2026-01-01', service: 'venice' }], ['another service', { version: V, service: 'workers-ai' }], ['just "true"', true]] as const) {
  const r = await post(consent === undefined ? {} : { consent });
  ok(`refused with ${why}, and nothing is sent to the model`, r.status === 403 && r.j.error === 'consent' && calls === 0);
}
const good = await post({ consent: { version: V, service: 'venice' } });
ok('with the tick for this service the reply comes', good.status === 200 && typeof good.j.reply === 'string' && calls > 0);
ok('consent is per service', consentOk({ consent: { version: V, service: 'venice' } }, 'venice') && !consentOk({ consent: { version: V, service: 'venice' } }, 'greenpt'));
ok('the Terms date moves with the switch', serverTermsDate({ VITE_HEALTH_CONSENT: 'on' }) === 'December 17, 2026' && serverTermsDate({}) === 'December 15, 2026');
process.env.VITE_HEALTH_CONSENT = '';
ok('switch off: no consent needed, as before', (await post({})).status === 200);

const read = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8');
for (const f of ['../src/coach/CoachDemo.tsx', '../src/coach/SummaryRequest.tsx', '../src/coach/TranscriptTools.tsx', '../src/lib/sealedCoach.ts']) ok(`${f.split('/').pop()} sends the consent`, read(f).includes('...consentField()'));
for (const f of ['../netlify/functions/canary-nightly.mts', '../scripts/staging-suite.mts']) ok(`${f.split('/').pop()} sends it too`, read(f).includes('HEALTH_CONSENT_VERSION'));
const demo = read('../src/coach/CoachDemo.tsx');
ok('the box, the refusal to start without it, and the way to withdraw', demo.includes('<HealthConsent') && demo.includes('Tick the box above to start.') && demo.includes('Stop, withdraw my agreement and clear this conversation'));
const box = read('../src/coach/HealthConsent.tsx');
ok('the approved wording', box.includes('I agree that what I type may include information about my health, including my mental health, and that Nenya may send it to') && box.includes('to write replies and to check for danger.') && box.includes('The coach cannot run without this.'));
