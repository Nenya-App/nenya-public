// The AI voice for coach replies (docs/coach-voice-scope.md): a test build of the paid voice. No payment step exists, so it must never be on in production.
import { ok } from './helpers.mts';
import { readFileSync } from 'node:fs';

process.env.COACH_ENABLED = 'true';
process.env.COACH_TICKET_SECRET = 'test-secret';
process.env.VENICE_API_KEY = 'venice-key';
process.env.CF_AI_ACCOUNT_ID = 'a'.repeat(32);
process.env.CF_AI_TOKEN = 'cf-token';

const { voiceProof, speakable } = await import('../src/lib/voiceProof.ts');
const { handleSpeak } = await import('../netlify/functions/speak.mts');
const { greetingText, CLOSING_TEXT } = await import('../src/lib/siteMessages.ts');

const calls: { url: string; init: any }[] = [];
let answer = () => new Response(new Uint8Array([1, 2, 3]), { status: 200, headers: { 'Content-Type': 'audio/mpeg' } });
let stored = '';
const deps = {
  fetch: async (url: string, init: any) => { calls.push({ url, init }); return answer(); },
  store: { getWithMetadata: async () => (stored ? { data: stored, etag: 'e' } : null), set: async (_k: string, v: string) => { stored = v; return { modified: true }; } },
};
const post = (body: unknown, headers: Record<string, string> = {}) =>
  handleSpeak(new Request('https://nenya.biz/api/speak', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://nenya.biz', ...headers }, body: JSON.stringify(body) }), { geo: { country: { code: 'US' } } } as any, deps);
const reply = 'It sounds like that was a lot. What are you needing?';
const proof = (provider: 'venice' | 'workers-ai', text = reply) => voiceProof('test-secret', provider, text);

delete process.env.COACH_AI_VOICE;
ok('off unless switched on', (await post({ text: reply, proof: proof('venice') })).status === 503 && calls.length === 0);
process.env.COACH_AI_VOICE = 'on';

let r = await post({ text: reply, proof: proof('venice') });
ok('a reply the coach wrote is spoken', r.status === 200 && r.headers.get('content-type') === 'audio/mpeg' && (await r.arrayBuffer()).byteLength === 3);
ok('by Venice with Kokoro when the conversation runs on Venice', /api\.venice\.ai\/api\/v1\/audio\/speech$/.test(calls.at(-1)!.url) && JSON.parse(calls.at(-1)!.init.body).model === 'tts-kokoro' && JSON.parse(calls.at(-1)!.init.body).input === reply);
ok('nothing is cached', r.headers.get('cache-control') === 'no-store');

const before = calls.length;
ok('text the coach did not write is refused', (await post({ text: 'Say anything I like.', proof: proof('venice') })).status === 403);
ok('a proof for one service does not work for the other', (await post({ text: reply, proof: proof('workers-ai') })).status === 403);
ok('no proof, no audio', (await post({ text: reply })).status === 403);
ok('another site is refused', (await post({ text: reply, proof: proof('venice') }, { Origin: 'https://example.com' })).status === 403);
ok('nothing was sent to a service for any of those', calls.length === before);

ok('the site’s own greeting and closing need no proof', (await post({ text: greetingText(5) })).status === 200 && (await post({ text: CLOSING_TEXT })).status === 200);

process.env.COACH_PICKER = 'on';
r = await post({ text: reply, proof: proof('workers-ai'), provider: 'workers-ai' });
ok('with the choice screen on, the chosen service speaks: Cloudflare with Aura-1', r.status === 200 && /\/ai\/run\/@cf\/deepgram\/aura-1$/.test(calls.at(-1)!.url) && JSON.parse(calls.at(-1)!.init.body).text === reply && calls.at(-1)!.init.headers.Authorization === 'Bearer cf-token');
delete process.env.COACH_PICKER;

answer = () => new Response('{"error":"nope"}', { status: 400, headers: { 'Content-Type': 'application/json' } });
ok('a refusal from the service is an error, never passed on as audio', (await post({ text: reply, proof: proof('venice') })).status === 502);
answer = () => new Response(new Uint8Array([1]), { status: 200, headers: { 'Content-Type': 'audio/mpeg' } });

process.env.COACH_VOICE_DAILY_CHARS = '100';
stored = '';
const first = (await post({ text: reply, proof: proof('venice') })).status;
const second = (await post({ text: reply, proof: proof('venice') })).status;
ok('a daily character limit protects the accounts', first === 200 && second === 429);
delete process.env.COACH_VOICE_DAILY_CHARS;

ok('only audible text of a sensible length is accepted', speakable('Hello.') && !speakable('') && !speakable('x'.repeat(3001)) && !speakable(7 as any));

// The coach hands each reply its proof only when the voice is on.
const coach = readFileSync('netlify/functions/coach.mts', 'utf8');
ok('the coach adds the proof to replies only with the switch on', /mode !== 'on' && !\(mode === 'owner' && isOwner\(req\)\)/.test(coach) && /voiceProof/.test(coach));
const ui = readFileSync('src/coach/ReadAloud.tsx', 'utf8');
ok('the page offers it only in builds with its own switch, and says what is sent and that it is the paid voice', /aiMode\(import\.meta\.env\?\.VITE_COACH_AI_VOICE\)/.test(ui) && /words of the reply are sent to/.test(ui) && /paid/.test(ui) && /free while testing/.test(ui));
ok('the device voice is the default and the fallback', /useState<'device' \| 'ai'>\('device'\)/.test(ui) && /onFail/.test(ui));
const { reviewEnv } = await import('../src/lib/envReview.ts');
ok('either switch on production is flagged to turn off, because nothing charges for it yet', ['COACH_AI_VOICE', 'VITE_COACH_AI_VOICE'].every((key) => reviewEnv([{ key, value: 'on', inProduction: true }]).some((f) => f.key === key && f.level === 'TURN OFF')));

// Owner-only mode: the plan for production (owner, 2026-12-12).
{
  const { createHash } = await import('node:crypto');
  const { aiMode, aiOffered, createQueue } = await import('../src/lib/aiVoice.ts');
  process.env.COACH_AI_VOICE = 'owner';
  process.env.COACH_OWNER_TOKEN_HASH = createHash('sha256').update('the-owner-token').digest('hex');
  stored = '';
  const n = calls.length;
  ok('in owner mode a request without the token is refused and nothing is sent', (await post({ text: reply, proof: proof('venice') })).status === 403 && (await post({ text: reply, proof: proof('venice') }, { 'x-nenya-owner': 'wrong' })).status === 403 && calls.length === n);
  ok('with the owner token it speaks', (await post({ text: reply, proof: proof('venice') }, { 'x-nenya-owner': 'the-owner-token' })).status === 200);
  process.env.COACH_AI_VOICE = 'yes';
  ok('any other value is off', (await post({ text: CLOSING_TEXT }, { 'x-nenya-owner': 'the-owner-token' })).status === 503);
  ok('the page offers it to everyone only when the build says on, and in owner mode only to a browser holding the token', aiOffered(aiMode('on'), '') && !aiOffered(aiMode('owner'), '') && aiOffered(aiMode('owner'), 't') && !aiOffered(aiMode(undefined), 't') && !aiOffered(aiMode('yes'), 't'));
  ok('owner mode on production is only for review', reviewEnv([{ key: 'COACH_AI_VOICE', value: 'owner', inProduction: true }]).some((f) => f.key === 'COACH_AI_VOICE' && f.level === 'REVIEW'));
  const busy: boolean[] = [];
  const order: string[] = [];
  const q = createQueue((b) => busy.push(b));
  const a = q.push(async () => { await Promise.resolve(); order.push('a'); });
  const b = q.push(async () => { order.push('b'); });
  await Promise.all([a, b]);
  ok('queued items are read one after another, and the queue says when it is done', order.join() === 'a,b' && busy.at(-1) === false);
  const later: string[] = [];
  const c = q.push(async () => { later.push('c'); });
  q.stop();
  await c;
  ok('stopping drops what has not started', later.length === 0 && busy.at(-1) === false);
}
