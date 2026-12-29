// Every visitor gets the same protections: no age question, no separate adult mode, nothing that switches a safeguard off by who is asking.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { ok } from './helpers.mts';

const doc = existsSync('docs/one-mode-for-everyone.md') ? readFileSync('docs/one-mode-for-everyone.md', 'utf8') : '';
const files = readdirSync('src/coach').filter((f) => f.endsWith('.tsx')).map((f) => [f, readFileSync(`src/coach/${f}`, 'utf8')] as const);
const server = readFileSync('netlify/functions/coach.mts', 'utf8');
const demo = readFileSync('src/coach/CoachDemo.tsx', 'utf8');

ok('the page of record exists and lists each safeguard that applies to everyone', /AI, not a person/.test(doc) && /hour/.test(doc) && /988/.test(doc) && /minors/.test(doc) && /no age question/i.test(doc));
ok('no coach screen asks for an age, a birth date or a "are you over 18" tick', files.every(([, t]) => !/birth|\bdob\b|over 18|are you (over|under)|type="date"|name="age"|id="age"/i.test(t.replace(/\/\/.*$/gm, ''))));
ok('the server reads no age from a request', !/body\.age|\.birth|isMinor|isAdult|ageGroup/.test(server));
ok('the minors line, the AI label and the hourly reminder are not conditional on anything about the visitor', !/(isMinor|isAdult|adultMode|ageGroup)\s*[?&|]/.test(demo) && /<CoachAiNotice/.test(demo) && /AI_REMINDER/.test(demo));
ok('the one age statement on the coach\'s start screen is 18 and older, with no parent or guardian allowance', /It is for people 18 and older/.test(demo) && !/13 and older|parent&rsquo;s or guardian&rsquo;s consent/.test(demo));
