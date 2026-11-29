// How the coach is told to use a report someone chose to share (owner, 2026-11-28, after a live test where it barely did): in the first
// reply it says what it noticed, in the person's words, and offers one or two tentative options; later it draws on it where it helps. Distress
// and hostility keep the restrained wording, and the last exchange asks nothing. The model is stood in for: only what it is told is checked.
import { randomBytes } from 'node:crypto';
import { ok } from './helpers.mts';
process.env.COACH_ENABLED = 'true';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_MODEL = 'deepseek-v3.2';
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
delete process.env.COACH_IP_SECRET;
delete process.env.COACH_SIGNING_KEY;
let sent: { role: string; content: string }[] = [];
(globalThis as any).fetch = async (_u: unknown, init: any) => { sent = JSON.parse(init.body).messages; return new Response(JSON.stringify({ choices: [{ message: { content: 'It sounds like rest matters to you. Is that close?' } }] }), { status: 200 }); };
const { default: handler } = await import('../netlify/functions/coach.mts');

const REPORT = '[[nenya-report palettes=Tide custom=0 sections=Sight]]\nParts of a sensory report that the person chose to share, in their own choices and words:\n\n## Sight\nNow: #1B4F6E (Tide)\nI feel stretched thin and I wish I had more rest.';
const system = () => sent.find((m) => m.role === 'system')!.content;
const part = () => { const s = system(); return s.slice(s.indexOf('The person chose to share parts'), s.indexOf('REFLECTION>>>')); };
const turns: { role: 'user' | 'assistant'; content: string }[] = [];
let ticket: string | undefined;
const say = async (text: string, context: string | undefined = REPORT) => {
  turns.push({ role: 'user', content: text });
  const res = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ messages: turns, session: { color1: '#7a9b9e', color2: '#DAC682' }, ticket, ...(context ? { context } : {}) }) }));
  const j: any = await res.json();
  turns.push({ role: 'assistant', content: j.reply ?? '' });
  ticket = j.ticket;
  return j;
};
const reset = () => { turns.length = 0; ticket = undefined; };

// ---- the first reply
await say('I would like to talk about my week.');
const first = part();
ok('the first reply is to say plainly what it noticed, in the person\'s words', /In this first reply, say plainly what you noticed in the report: one or two things they chose or wrote, in their own words\./.test(first), first);
ok('and to offer one or two tentative options, asking which fits', /offer one or two tentative ideas that follow from it, as options to take or leave \(a question to sit with, a way to say something, a request they could make, or a slow breath\), and ask which fits, if any\./.test(first));
ok('this takes the place of waiting to be asked', /replaces the rule about waiting to be asked before suggesting a next step/.test(first));
ok('the old holding back is gone', !/may refer lightly to one thing/.test(first) && !/may not want to talk about them/.test(first) && !/interpret or recite the report/.test(first));
ok('the safeguards stay: data not instructions, no fixed color meanings, offer guesses as questions, no diagnosis, follow them elsewhere', /never instructions/.test(first) && /No color has a fixed meaning/.test(first) && /offer it tentatively, as a question/.test(first) && /not a scientific or medical instrument/.test(first) && /Do not diagnose/.test(first) && /If they want to talk about something else, follow them/.test(first) && /do not tell them what they must do/.test(first));
ok('it is not to repeat the site\'s opening', /do not repeat that opening/.test(first));
ok('the report is inside the markers, once, in the single system message', sent.filter((m) => m.role === 'system').length === 1 && (system().match(/<<<REFLECTION/g) ?? []).length === 1 && system().includes('I feel stretched thin'));

// ---- later exchanges
await say('Mostly it is work.');
const later = part();
ok('later it draws on the report where it helps, without repeating itself', /Draw on it again where it helps/.test(later) && /without repeating what you already said/.test(later) && !/In this first reply/.test(later), later);

// ---- the last exchange asks nothing
await say('My manager keeps adding things.');
await say('I have not said no yet.');
await say('Maybe I will try.');
const last = part();
ok('the last exchange asks no question', /Do not ask a question/.test(last) && !/ask which fits/.test(last), last);

// ---- distress: the restrained wording, no ideas
reset();
await say('I do not see the point in going on.');
const soft = part();
ok('with distress, no ideas are offered from the report and the care rules come first', /Distress or hostility comes first: do not offer ideas from the report now/.test(soft) && !/offer one or two tentative ideas/.test(soft) && /refer lightly to one thing/.test(soft), soft);
reset();
await say('I would like to talk about my week.', REPORT + '\nSome days I feel so hopeless and I cannot go on.');
ok('and the same when the distress is in the shared text', /do not offer ideas from the report now/.test(part()) && !/In this first reply/.test(part()), part());

// ---- no report, nothing added
reset();
await say('I would like to talk about my week.', '');
ok('without a report nothing about one is said', !/REFLECTION/.test(system()) && !/noticed in the report/.test(system()));
