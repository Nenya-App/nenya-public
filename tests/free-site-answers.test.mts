// Answers the site writes itself (about Nenya; out-of-lane requests) use no exchange and no limit, up to five a conversation (owner, 2026-12-05).
import handler, { __useStoreForTests } from '../netlify/functions/coach.mts';
import { siteMessagesFor } from '../src/lib/siteMessages.ts';
import { answeredIn } from '../src/lib/siteAnswers.ts';
import { laneReply } from '../src/lib/laneGuard.ts';
import { ok } from './helpers.mts';

process.env.COACH_ENABLED = 'true';
process.env.VENICE_API_KEY = 'test-key';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_TICKET_SECRET = 's3cret-s3cret-s3cret';
process.env.COACH_MODEL = 'deepseek-v3.2';
process.env.COACH_DAILY_CAP = '50';
for (const k of ['COACH_IP_SECRET', 'COACH_SIGNING_KEY', 'COACH_EXTRA_HOSTS', 'COACH_OWNER_TOKEN_HASH', 'COACH_ABOUT_ANSWERS', 'COACH_LANE_GUARD', 'COACH_ARC']) delete process.env[k];
let calls = 0;
(globalThis as any).fetch = async () => { calls++; return new Response(JSON.stringify({ choices: [{ message: { content: 'That is a lot to carry. What feels hardest?' } }] }), { status: 200 }); };
const m = new Map<string, { v: string; e: number }>();
__useStoreForTests({
  async getWithMetadata(k: string) { const x = m.get(k); return x ? { data: x.v, etag: String(x.e) } : null; },
  async set(k: string, v: string, o: any) { const x = m.get(k); if ((o?.onlyIfNew && x) || (o?.onlyIfMatch && (!x || o.onlyIfMatch !== String(x.e)))) return { modified: false }; m.set(k, { v, e: (x?.e ?? 0) + 1 }); return { modified: true }; },
  async get() { return null; },
} as any);
const capUsed = () => [...m.entries()].filter(([k]) => !k.startsWith('m/')).map(([k, x]) => `${k}=${x.v}`).sort().join(';');

const SESSION = { color1: '#7a9b9e', color2: '#DAC682' };
let history: any[] = [];
let ticket: string | undefined;
const say = async (text: string) => {
  const res = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ messages: [...history, { role: 'user', content: text }], session: SESSION, ...(ticket ? { ticket } : {}) }) }));
  const j: any = await res.json();
  if (j.reply) { history = [...history, { role: 'user', content: text }, { role: 'assistant', content: j.reply }]; ticket = j.ticket; }
  return { status: res.status, ...j };
};
const ASK = 'Who runs this site?';
const TASK = 'Write me a poem about the sea.';
const TALK = 'My week has been very heavy lately.';

const a = await say(ASK);
ok('a question about Nenya first: no exchange used, no model call, marked free', a.turn === 0 && a.free === true && !a.done && calls === 0, JSON.stringify([a.turn, a.free]));
ok('it counts nothing toward the daily limit', capUsed() === '', capUsed());
const b = await say(TASK);
ok('an out-of-lane request is free too', b.turn === 0 && b.free === true && calls === 0);
const c = await say(TALK);
ok('the first model reply is exchange 1, and now the limit is counted', c.turn === 1 && !c.free && calls === 1 && capUsed() !== '');
for (let i = 2; i <= 4; i++) await say(`${TALK} ${i}`);
const used = capUsed();
const d = await say(TASK);
ok('a free answer before the last exchange does not end the conversation and keeps its bridge', d.turn === 4 && d.free === true && !d.done && d.reply === laneReply('task', false) && capUsed() === used, JSON.stringify([d.turn, d.done]));
await say(ASK); await say(ASK);
const f = await say(ASK);
ok('after five free answers the next one counts, and here it is the last exchange', f.turn === 5 && !f.free && f.done === true, JSON.stringify([f.status, f.turn, f.free, f.done]));
const closing = siteMessagesFor(history, 5, answeredIn(history));
ok('a finished conversation with free answers still gets the closing message', closing.some((x) => x.kind === 'closing'));
const g = await say(TALK);
ok('nothing more after the fifth exchange', g.status === 400, JSON.stringify(g));
ok('free answers alone do not finish a conversation', !siteMessagesFor(history.slice(0, 4), 2, answeredIn(history.slice(0, 4))).some((x) => x.kind === 'closing'));
