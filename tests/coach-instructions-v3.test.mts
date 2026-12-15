// v3 (docs/coach-instructions-v3.md), step 1: v2.1's instructions in a new order, with every unchanging rule first. Nothing added, nothing lost.
import { randomBytes } from 'node:crypto';
process.env.COACH_ENABLED = 'true';
process.env.COACH_ABOUT_ANSWERS = 'off';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice'; // these tests stub Venice's address
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_MODEL = 'deepseek-v3.2';
for (const k of ['COACH_MODULES', 'COACH_METHOD_NOTES', 'COACH_NEED_FOCUS', 'COACH_VALUES', 'COACH_DISTRESS_TEXT']) process.env[k] = 'on';
process.env.COACH_ARC = 'practice';
delete process.env.COACH_IP_SECRET;
delete process.env.COACH_SIGNING_KEY;
let sent: any[] = [];
(globalThis as any).fetch = async (_u: string, init: any) => { sent.push(JSON.parse(init.body).messages); return new Response(JSON.stringify({ choices: [{ message: { content: 'Thank you for telling me.' } }] }), { status: 200 }); };
const { default: handler, __instructionsFingerprint, __lastInstructionParts } = await import('../netlify/functions/coach.mts');
const { isInstructionsVersion } = await import('../src/lib/instructionsVersions.ts');
import { ok } from './helpers.mts';

const SESSION = { color1: '#7a9b9e', color2: '#DAC682' };
/** Plays a conversation and returns, for each exchange, the instruction parts and the system text the model was sent. */
async function play(version: string, texts: string[]) {
  process.env.COACH_INSTRUCTIONS = version;
  const messages: any[] = [], out: { parts: string[]; system: string }[] = [];
  let ticket: string | undefined;
  for (const content of texts) {
    messages.push({ role: 'user', content });
    sent = [];
    const res = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ messages, session: SESSION, ticket }) }));
    const j: any = await res.json();
    ticket = j.ticket;
    messages.push({ role: 'assistant', content: j.reply ?? 'ok' });
    if (sent[0]) out.push({ parts: __lastInstructionParts(), system: sent[0][0].content });
  }
  return out;
}

const TALKS: [string, string[]][] = [
  ['five ordinary exchanges', ['My boss moved the deadline again and I feel tired.', 'He does this every week and I never say anything.', 'What could I say to him tomorrow?', 'I think I want some respect.', 'That helps, thank you.']],
  ['distress', ['I cannot do this anymore.']],
  ['hostility', ['You are a useless stupid machine.']],
  ['a question about the coach', ['Are you a real person?']],
];

ok('v3 is a known wording', isInstructionsVersion('v3'));
for (const [name, texts] of TALKS) {
  const a = await play('v2.1', texts);
  const b = await play('v3', texts);
  ok(`${name}: v3 gives the same parts as v2.1 on every exchange, only in another order`, a.length === b.length && a.length > 0 && a.every((x, i) => JSON.stringify([...x.parts].sort()) === JSON.stringify([...b[i].parts].sort())), `${a.length} vs ${b.length}`);
}

const t = await play('v3', TALKS[0][1]);
const lead = (p: string[]) => p.slice(0, p.findIndex((x) => x.startsWith('Reply in plain') === false && x.startsWith('You are the Nenya coach') === false && x.startsWith('Distress comes first') === false && x.startsWith('What you are.') === false));
const fixedEnd = (p: string[]) => p.findIndex((x) => x.startsWith('Method notes you may reason with') || x.startsWith('This is a short preview'));
ok('the opening, distress, what you are and style come first', t.every((x) => x.parts[0].startsWith('You are the Nenya coach') && x.parts[1].startsWith('Distress comes first') && x.parts[2].startsWith('What you are.') && x.parts[3].startsWith('Reply in plain') && lead(x.parts).length >= 4));
ok('the method notes, the exchange number and this turn come after every unchanging rule', t.every((x) => fixedEnd(x.parts) >= 12), t.map((x) => fixedEnd(x.parts)).join(','));
const shared = (x: string, y: string) => { let i = 0; while (i < x.length && x[i] === y[i]) i++; return i; };
ok('the first 6,000 characters are identical through the exchanges before the last', t.slice(1, 4).every((x) => shared(t[0].system, x.system) >= 6000), t.slice(1).map((x) => shared(t[0].system, x.system)).join(','));
const soft = await play('v3', TALKS[1][1]);
ok('with distress the care note is still near the end and takes priority', soft[0].parts.at(-1)!.startsWith('The care note above takes priority') && soft[0].parts.findIndex((p) => p.startsWith('The latest message may signal distress')) > fixedEnd(soft[0].parts));
process.env.COACH_INSTRUCTIONS = 'v2.1';
const f21 = __instructionsFingerprint();
process.env.COACH_INSTRUCTIONS = 'v3';
ok('v3 has its own signed fingerprint', __instructionsFingerprint() !== f21);
delete process.env.COACH_INSTRUCTIONS;
