// The coach's start screens carry one plain notice: it is an AI and not a person, who can read what you type, that it is not a crisis service,
// and that it is for people 18 and over (owner, 2026-12-27). The writing helper is open to all ages and keeps its own wording.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const n = await import('../src/lib/coachNotices.ts');
const all = [n.COACH_AI_WHAT, n.COACH_AI_WHO_READS, n.COACH_NOT_CRISIS, n.COACH_ADULTS_ONLY].join(' ');
const comp = readFileSync('src/coach/CoachAiNotice.tsx', 'utf8');
const files = ['BreathFirst', 'SealedChat', 'ModeChooser', 'ProviderChoice', 'CoachDemo'].map((f) => [f, readFileSync(`src/coach/${f}.tsx`, 'utf8')] as const);
const helper = readFileSync('src/coach/WritingHelper.tsx', 'utf8');

ok('it says the tool uses AI and is not a person', /uses artificial intelligence \(AI\)/.test(n.COACH_AI_WHAT) && /not a person/.test(n.COACH_AI_WHAT));
ok('it says who can read what you type, and that the AI service does receive it', /Nobody at Nenya can see or read the words you type unless you choose to send them to us or share them yourself/.test(n.COACH_AI_WHO_READS) && /AI service/.test(n.COACH_AI_WHO_READS) && /its own policies apply/.test(n.COACH_AI_WHO_READS));
ok('it says it is not a crisis service and gives 988', /not a crisis service/.test(n.COACH_NOT_CRISIS) && /988/.test(n.COACH_NOT_CRISIS));
ok('it says the tool is not for anyone under 18, that using it under 18 breaks the Terms, and to leave', /not intended for anyone under 18/.test(n.COACH_ADULTS_ONLY) && /in violation of these Terms/.test(n.COACH_ADULTS_ONLY) && /leave this site/.test(n.COACH_ADULTS_ONLY));
ok('no wording offers a younger age with consent', !/parent|guardian|consent|13 and older|trusted adult/i.test(all));
ok('the notice links to the explainer page about AI, in a new tab so a conversation is not lost', /AboutPageLink page="ai-explained"/.test(comp) && /newTab/.test(comp));
ok('it is plain text on the page (no pop-up, no box to tick)', !/<input|role="dialog"|aria-modal/.test(comp));
for (const [f, src] of files) ok(`${f} shows the notice`, /<CoachAiNotice/.test(src));
ok('the start of the conversation shows it above the terms list', files.find(([f]) => f === 'CoachDemo')![1].indexOf('<CoachAiNotice') < files.find(([f]) => f === 'CoachDemo')![1].indexOf('Please leave out names'));
ok('the writing helper does not carry the 18-and-over notice (it is open to all ages)', !/CoachAiNotice/.test(helper));
