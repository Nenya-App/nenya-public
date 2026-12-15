// The provider picker, server side (owner, 2026-12-11): with COACH_PICKER=on the visitor chooses Venice AI or Cloudflare Workers AI at the start of a
// conversation, the choice rides in the session every ticket binds, and a different service means a new conversation. With it off nothing changes.
// The model calls are stubbed; nothing touches the network.
import handler, { __useStoreForTests } from '../netlify/functions/coach.mts';
import { COACH_PROVIDERS, VENICE_DEFAULT_MODEL, WORKERS_AI_DEFAULT_MODEL, coachModel, dailyCapSetting, dailyCountKey, offeredProviders, pickerOn, resolveProvider } from '../src/lib/coachProvider.ts';
import { capDay } from '../src/lib/dailyCap.ts';
import { ok } from './helpers.mts';

const ACCOUNT = '0123456789abcdef0123456789abcdef';
const BOTH = { VENICE_API_KEY: 'v-key', CF_AI_ACCOUNT_ID: ACCOUNT, CF_AI_TOKEN: 'cf-key' };

// The pure parts.
ok('the picker is off unless COACH_PICKER is exactly "on"', !pickerOn({}) && !pickerOn({ COACH_PICKER: 'true' }) && pickerOn({ COACH_PICKER: 'on' }));
ok('there are exactly three services (GreenPT added 2026-12-16)', COACH_PROVIDERS.join() === 'venice,workers-ai,greenpt');
ok('with the picker off only the site\'s own service is offered, and a request cannot change it', offeredProviders({ ...BOTH }).join() === 'venice' && resolveProvider('workers-ai', { ...BOTH }) === 'venice' && resolveProvider('workers-ai', { ...BOTH, COACH_PROVIDER: 'workers-ai' }) === 'workers-ai' && resolveProvider(undefined, { ...BOTH }) === 'venice');
ok('with the picker on both are offered when each has its credentials', offeredProviders({ ...BOTH, COACH_PICKER: 'on' }).join() === 'venice,workers-ai');
ok('a service without its credentials is not offered, and cannot be chosen', offeredProviders({ VENICE_API_KEY: 'v', COACH_PICKER: 'on' }).join() === 'venice' && resolveProvider('workers-ai', { VENICE_API_KEY: 'v', COACH_PICKER: 'on' }) === null && offeredProviders({ CF_AI_TOKEN: 'c', CF_AI_ACCOUNT_ID: 'short', COACH_PICKER: 'on' }).length === 0);
ok('with the picker on a missing, unknown or odd choice is refused, never defaulted', [undefined, null, '', 'cloudflare', 'Venice', 7, {}].every((x) => resolveProvider(x, { ...BOTH, COACH_PICKER: 'on' }) === null));
ok('each service gets its own model; COACH_MODEL applies only to the service whose id it is when the picker is on', coachModel({ ...BOTH, COACH_PICKER: 'on' }, 'venice') === VENICE_DEFAULT_MODEL && coachModel({ ...BOTH, COACH_PICKER: 'on' }, 'workers-ai') === WORKERS_AI_DEFAULT_MODEL && coachModel({ COACH_PICKER: 'on', COACH_MODEL: '@cf/qwen/qwen3-30b-a3b-fp8' }, 'venice') === VENICE_DEFAULT_MODEL && coachModel({ COACH_PICKER: 'on', COACH_MODEL: '@cf/qwen/qwen3-30b-a3b-fp8' }, 'workers-ai') === '@cf/qwen/qwen3-30b-a3b-fp8' && coachModel({ COACH_PICKER: 'on', COACH_MODEL: 'deepseek-v3.2' }, 'workers-ai') === WORKERS_AI_DEFAULT_MODEL);
ok('with the picker off COACH_MODEL wins as it always has', coachModel({ COACH_MODEL: 'deepseek-v3.2' }, 'venice') === 'deepseek-v3.2' && coachModel({ COACH_MODEL: 'deepseek-v3.2' }) === 'deepseek-v3.2');
ok('the daily count has one name as before, and one per service with the picker on', dailyCountKey('venice', {}) === 'daily-count' && dailyCountKey('workers-ai', { COACH_PICKER: 'on' }) === 'daily-count-workers-ai' && dailyCountKey('venice', { COACH_PICKER: 'on' }) === 'daily-count-venice');
ok('each service can have its own daily limit, falling back to COACH_DAILY_CAP; with the picker off only COACH_DAILY_CAP counts', dailyCapSetting('workers-ai', { COACH_PICKER: 'on', COACH_DAILY_CAP: '500', COACH_DAILY_CAP_WORKERS_AI: '80' }) === '80' && dailyCapSetting('venice', { COACH_PICKER: 'on', COACH_DAILY_CAP: '500', COACH_DAILY_CAP_WORKERS_AI: '80' }) === '500' && dailyCapSetting('workers-ai', { COACH_DAILY_CAP: '500', COACH_DAILY_CAP_WORKERS_AI: '80' }) === '500');

// End to end through the coach function.
process.env.COACH_ENABLED = 'true';
process.env.COACH_TICKET_SECRET = 's3cret-s3cret-s3cret';
process.env.COACH_PICKER = 'on';
process.env.COACH_PROVIDER = 'venice';
Object.assign(process.env, BOTH);
process.env.COACH_SEALED = 'off';
process.env.COACH_MODEL = 'deepseek-v3.2'; // a plain Venice model (the default is an encrypted one that needs its attestation stubbed); with the picker on it applies to Venice only
for (const k of ['COACH_SIGNING_KEY', 'COACH_EXTRA_HOSTS', 'COACH_DAILY_CAP', 'COACH_DAILY_CAP_VENICE', 'COACH_DAILY_CAP_WORKERS_AI', 'COACH_IP_SECRET', 'COACH_OWNER_TOKEN_HASH']) delete process.env[k];
const { generateKeyPairSync } = await import('node:crypto');
process.env.COACH_SIGNING_KEY = generateKeyPairSync('ed25519').privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64');

const makeStore = () => {
  const m = new Map<string, { v: string; e: number }>();
  return {
    async getWithMetadata(k: string) { const x = m.get(k); return x ? { data: x.v, etag: String(x.e) } : null; },
    async set(k: string, v: string, o: any) {
      const x = m.get(k);
      if (o.onlyIfNew && x) return { modified: false };
      if (o.onlyIfMatch && (!x || o.onlyIfMatch !== String(x.e))) return { modified: false };
      m.set(k, { v, e: (x?.e ?? 0) + 1 });
      return { modified: true };
    },
    async get() { return null; },
    peek: (k: string) => m.get(k)?.v,
    keys: () => [...m.keys()],
  };
};
let store = makeStore();
__useStoreForTests(store as any);

let calls: { url: string; auth: string; model: string }[] = [];
let failing: 'venice' | 'workers-ai' | null = null;
(globalThis as any).fetch = async (url: string, init: any) => {
  const u = String(url);
  const b = init?.body ? JSON.parse(init.body) : {};
  const which = u.includes('venice.ai') ? 'venice' : u.includes('api.cloudflare.com') ? 'workers-ai' : 'other';
  calls.push({ url: u, auth: init?.headers?.Authorization ?? '', model: b.model ?? u });
  if (which === failing) return new Response('nope', { status: 500 });
  if (which === 'workers-ai') return new Response(JSON.stringify({ result: { choices: [{ message: { content: 'I hear that. What feels heaviest right now?' }, finish_reason: 'stop' }], usage: { neurons: 15.7 } }, success: true }), { status: 200 });
  return new Response(JSON.stringify({ choices: [{ message: { content: 'That sounds heavy. What feels hardest right now?' } }] }), { status: 200 });
};
const COLORS = { color1: '#7a9b9e', color2: '#DAC682' };
const call = async (b: any, provider?: unknown) => {
  const session = provider === undefined ? COLORS : { ...COLORS, provider };
  const r = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ session, ...b }) }));
  return { status: r.status, json: await r.json() };
};
const said = (n: number) => `turn ${n} message about work`;

// The modes the page asks about before it shows anything.
const modes = await (await handler(new Request('https://nenya.biz/api/coach?modes'))).json();
ok('the page is told the picker is on and which services it may offer', modes.picker === true && modes.providers.join() === 'venice,workers-ai', JSON.stringify(modes));

// A conversation on each service.
let r = await call({ messages: [{ role: 'user', content: said(1) }] }, 'venice');
ok('choosing Venice sends the turn to Venice with its key, and nothing to Cloudflare', r.status === 200 && /That sounds heavy/.test(r.json.reply) && calls.length === 1 && calls[0].url.includes('venice.ai') && calls[0].auth === 'Bearer v-key' && calls[0].model === 'deepseek-v3.2', JSON.stringify(r.json));
const veniceTicket = r.json.ticket;
calls = [];
r = await call({ messages: [{ role: 'user', content: said(1) }] }, 'workers-ai');
ok('choosing Workers AI sends the turn to Cloudflare with its token, and nothing to Venice', r.status === 200 && /What feels heaviest/.test(r.json.reply) && calls.length === 1 && calls[0].url.includes(`/accounts/${ACCOUNT}/ai/run/${WORKERS_AI_DEFAULT_MODEL}`) && calls[0].auth === 'Bearer cf-key', JSON.stringify(calls));
const waiTicket = r.json.ticket;

// The choice is bound to the conversation.
calls = [];
const venHistory = [{ role: 'user', content: said(1) }, { role: 'assistant', content: 'That sounds heavy. What feels hardest right now?' }, { role: 'user', content: said(2) }];
r = await call({ messages: venHistory, ticket: veniceTicket }, 'workers-ai');
ok('a conversation begun on Venice cannot carry on at Workers AI: the ticket does not match and nothing is sent anywhere', r.status === 400 && r.json.error === 'ticket' && calls.length === 0, JSON.stringify(r.json));
r = await call({ messages: venHistory, ticket: veniceTicket }, 'venice');
ok('the same conversation carries on at Venice', r.status === 200 && calls.length === 1 && calls[0].url.includes('venice.ai'));
calls = [];
const waiHistory = [{ role: 'user', content: said(1) }, { role: 'assistant', content: 'I hear that. What feels heaviest right now?' }, { role: 'user', content: said(2) }];
r = await call({ messages: waiHistory, ticket: waiTicket }, 'venice');
ok('and one begun on Workers AI cannot carry on at Venice', r.status === 400 && r.json.error === 'ticket' && calls.length === 0);
r = await call({ messages: waiHistory, ticket: waiTicket });
ok('leaving the choice out on a later turn is refused, not read as the default', r.status === 400 && r.json.error === 'provider' && calls.length === 0);

// Refusals before anything is sent.
for (const [label, p] of [['no choice', undefined], ['an unknown service', 'openai'], ['a wrong case', 'Venice'], ['a number', 3]] as const) {
  r = await call({ messages: [{ role: 'user', content: said(1) }] }, p);
  ok(`${label} is refused with "provider" and nothing is sent`, r.status === 400 && r.json.error === 'provider' && calls.length === 0, JSON.stringify(r.json));
}

// No fallback.
failing = 'workers-ai';
r = await call({ messages: [{ role: 'user', content: said(1) }] }, 'workers-ai');
ok('if the chosen service fails, the person gets the failure notice and nothing is sent to the other one', r.status === 502 && r.json.error === 'upstream' && calls.every((c) => !c.url.includes('venice.ai')), JSON.stringify(r.json));
failing = 'venice';
calls = [];
r = await call({ messages: [{ role: 'user', content: said(1) }] }, 'venice');
ok('and the same the other way round', r.status === 502 && calls.every((c) => !c.url.includes('api.cloudflare.com')));
failing = null;

// Separate daily counts.
store = makeStore();
__useStoreForTests(store as any);
await call({ messages: [{ role: 'user', content: said(1) }] }, 'venice');
await call({ messages: [{ role: 'user', content: said(1) }] }, 'workers-ai');
await call({ messages: [{ role: 'user', content: said(1) }] }, 'workers-ai');
ok('each service has its own count for the day', store.peek('daily-count-venice') === `${capDay()}:1` && store.peek('daily-count-workers-ai') === `${capDay()}:2` && store.peek('daily-count') === undefined, store.keys().join());
process.env.COACH_DAILY_CAP_WORKERS_AI = '2';
r = await call({ messages: [{ role: 'user', content: said(1) }] }, 'workers-ai');
ok('one service reaching its limit does not close the other', r.status === 200 && r.json.blocked === 'cap');
r = await call({ messages: [{ role: 'user', content: said(1) }] }, 'venice');
ok('Venice still answers', r.status === 200 && /That sounds heavy/.test(r.json.reply));
delete process.env.COACH_DAILY_CAP_WORKERS_AI;

// A signed record names the service that ran it, and the signed session stays the two colors.
const full: any[] = [];
let ticket: string | undefined;
for (let t = 1; t <= 5; t++) {
  full.push({ role: 'user', content: said(t) });
  r = await call({ messages: full, ticket }, 'workers-ai');
  full.push({ role: 'assistant', content: r.json.reply });
  ticket = r.json.ticket;
}
r = await call({ action: 'receipt', messages: full, ticket }, 'workers-ai');
ok('the signed transcript names the service and its model, and the signed session is still just the two colors', r.status === 200 && r.json.transcript.meta.provider === 'workers-ai' && r.json.transcript.meta.model === WORKERS_AI_DEFAULT_MODEL && Object.keys(r.json.transcript.session).sort().join() === 'color1,color2', JSON.stringify(r.json.transcript?.meta));
r = await call({ action: 'receipt', messages: full, ticket }, 'venice');
ok('a receipt asked for under the other service is refused', r.status === 400 && r.json.error === 'ticket');

// Sealed mode is Venice's alone.
process.env.COACH_SEALED = 'on';
r = await call({ sealed: 'attest', nonce: 'a'.repeat(64) }, 'workers-ai');
ok('a sealed request under Workers AI is refused', r.status === 503 && r.json.error === 'sealed-provider', JSON.stringify(r.json));
process.env.COACH_SEALED = 'off';

// Picker off: nothing changes, and a provider the page sends is ignored.
process.env.COACH_PICKER = 'off';
calls = [];
r = await call({ messages: [{ role: 'user', content: said(1) }] }, 'workers-ai');
ok('with the picker off the site\'s own service answers whatever the page sends, and no "provider" is needed', r.status === 200 && calls.length === 1 && calls[0].url.includes('venice.ai'));
const offTicket = r.json.ticket;
r = await call({ messages: [{ role: 'user', content: said(1) }] });
r = await call({ messages: venHistory, ticket: offTicket });
ok('and tickets are the same with or without it, as before the picker existed', r.status === 200);
const modesOff = await (await handler(new Request('https://nenya.biz/api/coach?modes'))).json();
ok('the page is told there is no choice', modesOff.picker === false && modesOff.providers.join() === 'venice');
