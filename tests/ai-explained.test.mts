// "What AI Is, and How the Coach Uses It": a plain page tied to the coach's notice and to the Terms (Section 15). It adds no promise the code does not keep.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const page = readFileSync('src/app/components/about/AiExplained.tsx', 'utf8');
const n = await import('../src/lib/coachNotices.ts');
const routes = readFileSync('src/lib/aboutRoutes.ts', 'utf8');
const menu = readFileSync('src/app/components/about/AboutMenu.tsx', 'utf8');
const aboutNenya = readFileSync('src/app/components/AboutNenya.tsx', 'utf8');
const sitemap = readFileSync('public/sitemap.xml', 'utf8');
const terms = readFileSync('src/lib/legalDocument.ts', 'utf8');
const text = page.replace(/<[^>]+>/g, ' ').replace(/\{[^}]*\}/g, ' ').replace(/&rsquo;/g, '\u2019').replace(/\s+/g, ' ');

ok('the page has its title', />What AI Is, and How the Coach Uses It</.test(page));
ok('it is in the routes, the menu, the page switch and the sitemap', /'ai-explained'/.test(routes) && /id: 'ai-explained'/.test(menu) && /currentSection === 'ai-explained'/.test(aboutNenya) && /about\/ai-explained/.test(sitemap));
ok('it uses the same four notice sentences the coach screens show', ['COACH_AI_WHAT', 'COACH_AI_WHO_READS', 'COACH_NOT_CRISIS', 'COACH_ADULTS_ONLY'].every((k) => page.includes(k)) && Object.keys(n).includes('COACH_ADULTS_ONLY'));
ok('it explains what AI is, in terms that say it matches patterns and does not understand or feel', /language model/.test(text) && /by pattern/.test(text) && /does not feel anything/.test(text));
ok('it says the AI can be wrong and does not remember', /still be wrong/.test(text) && /does not remember you/.test(text));
ok('it says the AI service receives the words and that Nenya does not read or keep them', /does receive your words/.test(text) && /Nobody at Nenya reads a conversation while it is happening, and we do not keep it/.test(text));
ok('it says the coach is not a crisis service, gives 988, and says no clinician reviewed it and no study', /not a crisis service/.test(text + n.COACH_NOT_CRISIS) && /988/.test(n.COACH_NOT_CRISIS) && /No clinician has reviewed/.test(text) && /not studied whether it helps/.test(text));
ok('it says the coach is for people 18 and older, with no allowance for younger people', /for people 18 and older/.test(text) && !/parent|guardian|consent|trusted adult|13 and older/i.test(text + Object.values(n).join(' ')));
ok('each way the site works around the AI is in the Terms (Section 15)', /replaces some common identifiers|Removing identifiers/.test(terms) && /Words the site writes, not the AI/.test(terms) && /Safety checks and stops/.test(terms));
ok('it names no particular AI service (the start screen does, and the service can change)', !/Venice|Cloudflare|GreenPT|Gemma/i.test(text));
const coachFiles = ['BreathFirst', 'SealedChat', 'ModeChooser', 'ProviderChoice', 'CoachDemo'].map((f) => readFileSync(`src/coach/${f}.tsx`, 'utf8'));
ok('every start screen of the coach links to it through the notice', coachFiles.every((s) => /<CoachAiNotice/.test(s)) && /page="ai-explained"/.test(readFileSync('src/coach/CoachAiNotice.tsx', 'utf8')));
