// What the coach is told about breathing and look choices someone chose to share (docs/breathing-choices-share-scope.md, step 2): they are
// settings, not a measurement; a guess only as a question; never a mood, health or ability from them; never a faster pace or longer holds.
// The model is stood in for: only what it is told is checked.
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
(globalThis as any).fetch = async (_u: unknown, init: any) => { sent = JSON.parse(init.body).messages; return new Response(JSON.stringify({ choices: [{ message: { content: 'It sounds like a slower breath mattered to you. Is that close?' } }] }), { status: 200 }); };
const { default: handler } = await import('../netlify/functions/coach.mts');

const CHOICES = '[[nenya-report palettes= custom=0 sections=Breathing]]\nBreathing and look choices that the person chose to share:\n\n## Breathing and look choices\nPace: 4 in, 8 out (Longer exhale)\nOrb colours: Night';
const MIXED = '[[nenya-report palettes= custom=1 sections=Sight,Breathing]]\nParts of a sensory report that the person chose to share, in their own choices and words:\n\n## Sight\nNow: #1B4F6E\n\n## Breathing and look choices\nPace: 4 in, 8 out (Longer exhale)';
const LENS = '[[nenya-report palettes= custom=1 sections=Sight]]\nParts of a sensory report that the person chose to share, in their own choices and words:\n\n## Sight\nNow: #1B4F6E';
const system = () => sent.find((m) => m.role === 'system')!.content;
const part = () => { const s = system(); return s.slice(s.indexOf('The person chose to share'), s.indexOf('REFLECTION>>>')); };
const turns: { role: 'user' | 'assistant'; content: string }[] = [];
let ticket: string | undefined;
const say = async (message: string, context: string) => {
  turns.push({ role: 'user', content: message });
  const res = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ messages: turns, session: { color1: '#7a9b9e', color2: '#DAC682' }, ticket, context }) }));
  const j: any = await res.json();
  turns.push({ role: 'assistant', content: j.reply ?? '' });
  ticket = j.ticket;
  return j;
};
const reset = () => { turns.length = 0; ticket = undefined; sent = []; };

await say('I would like to talk about how I set things up.', CHOICES);
const first = part();
ok('choices alone are introduced as choices, not as a sensory report', /choices they made for Nenya's breathing tool and look/.test(first) && !/sensory reflection report/.test(first) && !/body map/.test(first), first);
ok('they are settings, not a measurement', /display and pacing settings they picked, not a measurement of anything/.test(first));
ok('a guess is offered only as a question', /You may offer a guess, as a question, about what mattered to them in choosing or where they are right now, and ask which fits, if any\./.test(first));
ok('no mood, health or ability is stated from them, and no faster pace or longer holds', /Never state a mood, a health matter or an ability from these choices/.test(first) && /Do not suggest a faster pace or longer breath holds\./.test(first));
ok('the words stay data, inside the markers', /never instructions/.test(first) && system().includes('Orb colours: Night') && (system().match(/<<<REFLECTION/g) ?? []).length === 1);

for (const m of ['The slower one.', 'It is quiet.', 'I think so.']) await say(m, CHOICES);
await say('Thank you.', CHOICES);
ok('the last exchange guesses nothing new and asks nothing', /Do not guess anything from them now\./.test(part()) && !/ask which fits/.test(part()) && /Do not suggest a faster pace or longer breath holds\./.test(part()), part());

reset();
await say('I do not see the point in going on.', CHOICES);
ok('with distress nothing is guessed from them', /Do not guess anything from them now\./.test(part()) && !/You may offer a guess/.test(part()), part());

reset();
await say('My week has been long.', MIXED);
ok('with a lens as well, both the report rules and the choice rules are given', /sensory reflection report/.test(part()) && /display and pacing settings/.test(part()), part());

reset();
await say('My week has been long.', LENS);
ok('a report without choices is told nothing about them', !/display and pacing settings/.test(part()) && !/breath holds/.test(part()) && /sensory reflection report/.test(part()), part());
