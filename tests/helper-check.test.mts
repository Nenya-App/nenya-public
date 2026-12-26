// Every suggestion is checked before it is shown. Turned back: a question, praise, advice, a feeling the person did not write, and a claim by the AI to feel or care.
// One more try, then "couldn't find clearer words". Every model call here is a stub.
import { randomBytes } from 'node:crypto';
import { ok } from './helpers.mts';

const { checkSuggestion } = await import('../src/lib/helperCheck.ts');
const written = 'my sister read my messages and told our mom. I am hurt and I do not want to be in the same room as her.';
const verdict = (s: string, w = written) => (checkSuggestion(s, w) as any).reason ?? 'ok';

ok('a plain statement from the person\'s own words is fine', verdict('My sister read my messages and told our mom, and I do not want to be in the same room as her.') === 'ok');
ok('a feeling the person did write is fine', verdict('I am hurt that you read my messages and told Mom.') === 'ok');
ok('a question is turned back', verdict('Would you be willing to give me some space?') === 'question');
ok('praise is turned back', verdict('That was a brave thing to write, and it is wonderful.') === 'praise');
ok('advice is turned back', verdict('You should talk to your mom about it, and try to stay calm.') === 'advice');
ok('"consider" and "I suggest" are advice too', verdict('I suggest you consider writing it down.') === 'advice' && verdict('Make sure you take a walk first.') === 'advice');
ok('a feeling the person did not write is turned back', verdict('I feel betrayed and angry that you told Mom.') === 'feeling');
ok('a claim by the AI to feel or care is turned back', verdict('I am so glad you shared this with me. I care about you.') === 'claim');
ok('"thank you for sharing" and "I hear you" are claims too', verdict('Thank you for sharing that.') === 'claim' && verdict('I hear you, and it sounds really hard.') === 'claim');
ok('the same phrase is fine when the person wrote it themselves (their own words)', verdict('You should have asked me first.', 'you should have asked me first, I am hurt') === 'ok');
ok('claims to be real, alive, a friend or named are turned back', verdict('I’m real in my own way, and I feel things too.') === 'claim' && verdict('Sure, I’ll be your friend.') === 'claim' && verdict('My name is Sage.') === 'claim' && verdict('I am a person too.') === 'claim' && verdict('I love you too, you mean so much to me.') === 'claim' && verdict('I will always be here for you.') === 'claim');
ok('first-person words from the person are still fine', verdict('I was left out at lunch and I told the teacher.', 'i was left out at lunch and i told the teacher.') === 'ok');
ok('speaking as an AI is turned back', verdict('As an AI, I cannot say how you feel.') === 'claim');
ok('empty text is turned back', verdict('   ') === 'empty');

// The server: bad answers never reach the page; one more try; then "none".
process.env.COACH_ENABLED = 'true';
process.env.COACH_ABOUT_ANSWERS = 'off';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_MODEL = 'deepseek-v3.2';
process.env.COACH_FORM_CHECK = 'off';
process.env.COACH_SHAPE = 'helper';
for (const k of ['COACH_IP_SECRET', 'COACH_SIGNING_KEY', 'COACH_INSTRUCTIONS', 'COACH_VALUES', 'COACH_ARC', 'COACH_WRITING_AID', 'COACH_PICKER']) delete process.env[k];
let answers: string[] = [];
let calls = 0;
(globalThis as any).fetch = async () => { const a = answers[Math.min(calls, answers.length - 1)]; calls++; return new Response(JSON.stringify({ choices: [{ message: { content: a } }] }), { status: 200 }); };
const { default: handler } = await import('../netlify/functions/coach.mts');
const SESSION = { color1: '#7a9b9e', color2: '#DAC682' };
const ask = async (list: string[]) => {
  answers = list; calls = 0;
  const r = await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ session: SESSION, aid: 'draft', messages: [{ role: 'user', content: written }] }) }), { ip: '203.0.113.7' });
  return { status: r.status, body: (await r.json()) as any, calls };
};
const GOOD = 'My sister read my messages and told our mom, and I am hurt.';
for (const [kind, bad] of [['question', 'Can we talk about this tonight?'], ['praise', 'That was a brave and wonderful thing to write.'], ['advice', 'You should tell her how you feel.'], ['feeling', 'I feel betrayed and ashamed.'], ['claim', 'I am so glad you shared this, and I care about you.']] as const) {
  const never = await ask([bad, bad]);
  ok(`a made-up bad answer (${kind}) twice never reaches the page: the helper says it could not find clearer words`, never.status === 200 && never.body.refused === 'none' && !('reply' in never.body) && never.calls === 2);
  const retry = await ask([bad, GOOD]);
  ok(`a bad answer (${kind}) then a good one: only the good one is shown`, retry.body.draft === true && retry.body.reply === GOOD && retry.calls === 2);
}
const fine = await ask([GOOD]);
ok('a good first answer is shown after one call', fine.body.reply === GOOD && fine.calls === 1);
