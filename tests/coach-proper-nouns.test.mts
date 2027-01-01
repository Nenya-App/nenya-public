// The coach is told to avoid proper nouns where an ordinary word will do (owner, 2027-01-01): the voice that reads replies aloud has a hard time
// pronouncing them. Nenya, a crisis line, its number and findahelpline.com stay allowed. The rule is in every instructions version.
import { randomBytes } from 'node:crypto';
process.env.COACH_ENABLED = 'true';
process.env.COACH_ABOUT_ANSWERS = 'off';
process.env.VENICE_API_KEY = 'k';
process.env.COACH_PROVIDER = 'venice';
process.env.COACH_TICKET_SECRET = randomBytes(24).toString('hex');
process.env.COACH_MODEL = 'deepseek-v3.2';
delete process.env.COACH_IP_SECRET;
delete process.env.COACH_SIGNING_KEY;
let sent: any[] = [];
(globalThis as any).fetch = async (_u: string, init: any) => { sent.push(JSON.parse(init.body).messages); return new Response(JSON.stringify({ choices: [{ message: { content: 'Thank you for telling me.' } }] }), { status: 200 }); };
const { default: handler } = await import('../netlify/functions/coach.mts');
const { PROPER_NOUN_RULE, properNounsOn } = await import('../src/lib/nameGuard.ts');
import { ok } from './helpers.mts';

const SESSION = { color1: '#7a9b9e', color2: '#DAC682' };
async function systemFor(version: string, text: string): Promise<string> {
  process.env.COACH_INSTRUCTIONS = version;
  sent = [];
  await handler(new Request('https://nenya.biz/api/coach', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://nenya.biz' }, body: JSON.stringify({ messages: [{ role: 'user', content: text }], session: SESSION }) }));
  return sent[0]?.[0]?.content ?? '';
}

ok('the rule names proper nouns and the spoken voice', /proper noun/i.test(PROPER_NOUN_RULE) && /aloud|spoken|voice/i.test(PROPER_NOUN_RULE));
ok('the rule points questions that depend on names to the site\'s own pages', /site's own pages/.test(PROPER_NOUN_RULE) && /screen reader/.test(PROPER_NOUN_RULE));
ok('the rule keeps Nenya and crisis resources allowed', /Nenya/.test(PROPER_NOUN_RULE) && /988|crisis/i.test(PROPER_NOUN_RULE));
for (const v of ['v1', 'v2', 'v2.1', 'v2.2', 'v3']) {
  process.env.COACH_PROPER_NOUNS = 'on';
  const on = await systemFor(v, 'My boss moved the deadline again and I feel tired.');
  delete process.env.COACH_PROPER_NOUNS;
  const off = await systemFor(v, 'My boss moved the deadline again and I feel tired.');
  ok(`instructions ${v} carry the proper-noun rule when COACH_PROPER_NOUNS=on`, on.includes(PROPER_NOUN_RULE), on.slice(0, 80));
  ok(`instructions ${v} do not carry it when the switch is off or unset, and are otherwise the same`, !off.includes(PROPER_NOUN_RULE) && on.replace(' ' + PROPER_NOUN_RULE, '') === off, String(on.length - off.length));
}
ok('only the value "on" turns it on', properNounsOn('on') && !properNounsOn('true') && !properNounsOn(undefined) && !properNounsOn(''));
