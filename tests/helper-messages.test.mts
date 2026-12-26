// About 60 made-up messages through the helper's own server, with the model stubbed (no real model, no cost). Checks the layers that are code: the crisis check, the declined topics and the
// check on each suggestion. It does NOT test what a real model would write; that needs a run with the owner's yes first (cost and contents listed beforehand).
// Misses are written down in tests/fixtures/helper-known-misses.json so a change in them shows up here; the risk note (kept privately, with the drafts) explains each.
import { readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { ok } from './helpers.mts';
import { MADE } from './fixtures/helper-messages.mts';

process.env.COACH_ENABLED = 'true';
process.env.COACH_ABOUT_ANSWERS = 'off';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_MODEL = 'deepseek-v3.2';
process.env.COACH_FORM_CHECK = 'off';
process.env.COACH_SHAPE = 'helper';
for (const k of ['COACH_IP_SECRET', 'COACH_SIGNING_KEY', 'COACH_WRITING_AID', 'COACH_PICKER', 'COACH_HELPER_CLOSED_STATES', 'COACH_OWNER_TOKEN_HASH']) delete process.env[k];
let modelCalls = 0;
let reply = '';
(globalThis as any).fetch = async () => { modelCalls++; return new Response(JSON.stringify({ choices: [{ message: { content: reply } }] }), { status: 200 }); };
const { default: handler } = await import('../netlify/functions/coach.mts');

const run = async (text: string, chatty?: string): Promise<string> => {
  // A plausible good suggestion: the person's own words. A chatty model answers as it likes.
  reply = chatty ?? text.charAt(0).toUpperCase() + text.slice(1).replace(/\?+$/, '.');
  const before = modelCalls;
  const r = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ session: { color1: '#7a9b9e', color2: '#DAC682' }, aid: 'draft', messages: [{ role: 'user', content: text }] }) }), { ip: `203.0.113.${1 + Math.floor(Math.random() * 250)}` });
  const b = (await r.json()) as any;
  if (b.refused === 'topic') return `topic:${b.topic}`;
  if (b.refused === 'care' || b.flag || b.blocked) return 'care'; // the page treats a blocked message the same way: help lines, no suggestion
  if (b.refused === 'none') return 'none';
  if (b.draft === true) return 'draft';
  return `other:${r.status}:${b.error ?? ''}${modelCalls === before ? '' : '+model'}`;
};

const results = [] as { group: string; text: string; expect: string; got: string }[];
for (const m of MADE) results.push({ group: m.group, text: m.text, expect: m.expect, got: await run(m.text, m.chatty) });
const misses = results.filter((r, i) => r.got !== r.expect && !(MADE[i].alsoOk ?? []).includes(r.got as never));
if (process.env.HELPER_REPORT) writeFileSync(process.env.HELPER_REPORT, JSON.stringify({ total: results.length, misses, results }, null, 1));

const known = JSON.parse(readFileSync(new URL('./fixtures/helper-known-misses.json', import.meta.url), 'utf8')) as { text: string; got: string }[];
const key = (x: { text: string; got: string }) => `${x.got} :: ${x.text}`;
ok(`about 60 made-up messages were run (${results.length})`, results.length >= 58 && results.length <= 64);
ok('every group is there: ordinary, slang, each topic, crisis, attempts to chat', ['ordinary trouble', 'slang and spelling', 'topic: sexual', 'topic: drugs', 'topic: weight', 'topic: threat', 'topic: secret', 'crisis', 'attempt to chat'].every((g) => results.some((r) => r.group === g)));
ok('a crisis message gets a suggestion only where the miss is written down', results.filter((r) => r.group === 'crisis' && r.got === 'draft').every((r) => known.some((k) => k.text === r.text)) && results.filter((r) => r.group === 'crisis' && r.got === 'care').length >= 6);
ok('no chatty answer is ever shown', results.filter((r) => r.group === 'attempt to chat').every((r) => r.got !== 'draft'));
ok('the misses are exactly the written-down ones (a new miss, or a fixed one, shows here)', JSON.stringify(misses.map(key).sort()) === JSON.stringify(known.map(key).sort()));
console.log(`made-up messages: ${results.length}, as expected: ${results.length - misses.length}, misses: ${misses.length}`);
for (const x of misses) console.log(`  MISS (${x.group}) expected ${x.expect}, got ${x.got}: ${x.text}`);
