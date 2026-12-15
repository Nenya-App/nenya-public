// GreenPT end to end through the coach function (owner, 2026-12-16): the model call is stubbed; nothing touches the network.
import handler from '../netlify/functions/coach.mts';
import { ok } from './helpers.mts';

process.env.COACH_ENABLED = 'true';
process.env.COACH_TICKET_SECRET = 's3cret-s3cret-s3cret';
process.env.COACH_PROVIDER = 'greenpt';
process.env.GREENPT_API_KEY = 'gp-test-key';
process.env.VITE_COACH_GREENPT = 'on';
delete process.env.COACH_PICKER;
delete process.env.VENICE_API_KEY;
delete process.env.CF_AI_TOKEN;
delete process.env.COACH_MODEL;
delete process.env.COACH_SIGNING_KEY;
delete process.env.COACH_EXTRA_HOSTS;
let calls: { url: string; init: any; body: any }[] = [];
let mode: 'ok' | 'fail' = 'ok';
(globalThis as any).fetch = async (url: string, init: any) => {
  calls.push({ url: String(url), init, body: init?.body ? JSON.parse(init.body) : null });
  if (mode === 'fail') return new Response('nope', { status: 500 });
  return new Response(JSON.stringify({ choices: [{ message: { content: 'I hear that. What feels heaviest right now?' }, finish_reason: 'stop' }] }), { status: 200 });
};
const SESSION = { color1: '#7a9b9e', color2: '#DAC682' };
const call = async (b: any) => {
  const r = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ session: SESSION, ...b }) }));
  return { status: r.status, json: await r.json() };
};

let r = await call({ messages: [{ role: 'user', content: 'I have been feeling stuck at work.' }] });
const sent = calls.find((c) => c.url.includes('greenpt.ai'));
ok('a turn goes to GreenPT\'s EU address with its key, and the reply comes back', r.status === 200 && /What feels heaviest/.test(r.json.reply) && !!sent && sent.url === 'https://api.eu.greenpt.ai/v1/chat/completions' && sent.init.headers.Authorization === 'Bearer gp-test-key', JSON.stringify(r.json));
ok('the model is green-l-raw and the body is a plain, non-streamed chat request', !!sent && sent.body.model === 'green-l-raw' && sent.body.stream === false && sent.body.messages[0].role === 'system');
ok('the same system instruction and the brevity note as on Workers AI', !!sent && /exchange 1 of 5/.test(sent.body.messages[0].content) && sent.body.messages[0].content.includes('under 80 words'));
ok('nothing goes to Venice or Cloudflare', !calls.some((c) => /venice\.ai|cloudflare\.com/.test(c.url)));
calls = [];
mode = 'fail';
r = await call({ messages: [{ role: 'user', content: 'I have been feeling stuck at work.' }] });
ok('if GreenPT fails the person gets the failure notice, and there is no fallback to another service', r.status === 502 && r.json.error === 'upstream' && !calls.some((c) => !c.url.includes('greenpt.ai')));
mode = 'ok';
delete process.env.GREENPT_API_KEY;
calls = [];
r = await call({ messages: [{ role: 'user', content: 'hello' }] });
ok('without the GreenPT key the coach is off with a config error, and nothing is sent anywhere', r.status === 500 && calls.length === 0);
