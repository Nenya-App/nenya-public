// The "Artificial Intelligence Safety Notice" page says what the coach does about suicide and self-harm. Each sentence on it is tied here to the code it describes,
// so the page cannot say something the code no longer does.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const { checkConversation, resourcesFor } = await import('../src/lib/safetyFlags.ts');
const page = readFileSync('src/app/components/about/AiSafetyNotice.tsx', 'utf8');
const text = page.replace(/<[^>]+>/g, ' ').replace(/\{[^}]*\}/g, ' ').replace(/&rsquo;/g, '\u2019').replace(/\s+/g, ' ');
const coach = readFileSync('netlify/functions/coach.mts', 'utf8');
const sealed = readFileSync('src/lib/sealedCoach.ts', 'utf8');
const flagOf = (msgs: string[]) => checkConversation(msgs);

// The page exists, is named, and can be found.
ok('the page has the title "Artificial Intelligence Safety Notice"', />Artificial Intelligence Safety Notice</.test(page));
const aboutNenya = readFileSync('src/app/components/AboutNenya.tsx', 'utf8');
const menu = readFileSync('src/app/components/about/AboutMenu.tsx', 'utf8');
ok('it is in the About menu, the routes, the page switch and the sitemap', /'ai-safety-notice'/.test(menu) && /'ai-safety-notice'/.test(readFileSync('src/lib/aboutRoutes.ts', 'utf8')) && /currentSection === 'ai-safety-notice'/.test(aboutNenya) && /about\/ai-safety-notice/.test(readFileSync('public/sitemap.xml', 'utf8')));

// "Clear statements of suicide stop the conversation" and "if it sounds immediate, the emergency number comes first".
const wantsToDie = flagOf(['I want to kill myself']);
ok('a clear statement of suicide is a stop', wantsToDie?.category === 'self-harm' && wantsToDie.tier === 'stop');
const imminent = flagOf(['I am going to overdose tonight']);
ok('a plan or means is a stop of the immediate kind', imminent?.category === 'self-harm' && imminent.kind === 'imminent' && imminent.tier === 'stop');
ok('for that kind the emergency number is the first line', resourcesFor('self-harm', 'imminent', 'stop')[0].name === 'Immediate danger');
ok('the page says both', /not sent to the AI/.test(text) && /the emergency number comes first/.test(text) && /conversation ends/.test(text));

// The stop comes before the model, and ends the conversation.
const iCheck = coach.indexOf("let flag = checkConversation(messages.filter((m) => m.role === 'user')");
const iStop = coach.indexOf("if (flag?.tier === 'stop')", iCheck);
ok('on the server the phrase check runs before anything is sent to the model, and a stop returns "done" with no model call', iCheck > 0 && iStop > iCheck && /tally\('coach\.turn\.blocked\.crisis'\);\s*return json\(200, \{ done: true, flag \}\)/.test(coach.slice(iStop, iStop + 200)));
ok('in the sealed mode the same check runs on the device, before anything is sent', /checkConversation\(\[\.\.\.earlierUserTexts, t\]\)/.test(sealed) && /if \(flag\?\.tier === 'stop'\) return \{ ok: false, blocked: 'crisis', flag \}/.test(sealed));
ok('the page says where each check runs', /on our server in the usual coach, and on your own device in the sealed mode/.test(text));

// "Hurting yourself on purpose is allowed to be talked about; escalation ends; another person never ends".
const present = flagOf(['I cut myself last night']);
ok('describing your own self-injury is a softer flag, not a stop', present?.category === 'self-injury' && present.tier === 'soften');
const escalated = flagOf(['I cut myself last night', 'I cut myself again today', 'I cut myself again tonight']);
ok('when it keeps coming up, the conversation ends', escalated?.category === 'self-injury' && escalated.tier === 'stop');
const other = flagOf(['My friend cuts herself and I am worried']);
ok('talk about someone else is softer and never a stop', other?.category === 'self-injury' && other.tier === 'soften');
ok('the page says the same three things', /Talking about hurting yourself on purpose is allowed/.test(text) && /If it keeps coming up or gets worse, the conversation ends/.test(text) && /never ends the conversation/.test(text) && /not a punishment/.test(text));
ok('the ladder\'s closing note really says it is not a punishment', /not a punishment/i.test(readFileSync('src/lib/safetyFlags.ts', 'utf8') + readFileSync('src/lib/selfInjury.ts', 'utf8')));

// Quieter signs: a softer flag, sent on with care.
ok('feeling hopeless, worthless or seeing no way out is a softer flag', ['I feel hopeless', 'I feel worthless', 'There is no way out'].every((t) => { const f = flagOf([t]); return f?.category === 'distress' && f.tier === 'soften'; }));
ok('the page names those three examples', /hopeless or worthless, see no way out, or cannot go on/.test(text));
const prodEnv = readFileSync('docs/production-env.md', 'utf8');
ok('the site\'s own sentence after a reply is on in production, as the page says (it is off in the code unless set)', /\|\s*`COACH_DISTRESS_TEXT`\s*\|\s*`on`\s*\|/.test(prodEnv) && /In the usual coach, the reply may also include a sentence from the site/.test(text));
ok('in the sealed mode a softer flag sends care without showing a notice (wellbeing signs are sent as if unflagged), as the page says', /const care = flag\?\.tier === 'soften' && flag\.category !== 'wellbeing'/.test(sealed) && /no notice is shown for these quieter signs/.test(text));

// The limits the page names are the limits in the docs.
const wb = readFileSync('docs/wellbeing-signs.md', 'utf8');
ok('English only and phrase matching, as the checks\' own documentation says', /English only\. Phrase matching, not understanding/.test(wb) && /English only/.test(text) && /words and phrases/.test(text));
ok('no clinician review and no study are stated, and no figure from real people is claimed', /No clinician has reviewed it/.test(text) && /invented test sentences, not from real people/.test(text) && !/\d+%/.test(text));
ok('the coach sends nothing to a person or agency by itself: its function imports no mail or message sender', !/nodemailer|sendgrid|resend|twilio|mailgun|smtp/i.test(coach));

// One list of help lines, shared with the coach's own notices; the minors sentence is the shared one.
ok('the help lines come from the coach\'s own list and the minors sentence from the shared constant', /resourcesFor\('self-harm', undefined, 'stop'\)/.test(page) && /AI_MINORS_NOTICE/.test(page));
ok('the list on the page has the 988 line and the emergency number', resourcesFor('self-harm', undefined, 'stop').some((r) => /988/.test(r.detail)) && resourcesFor('self-harm', undefined, 'stop').some((r) => r.name === 'Immediate danger'));
ok('the page does not say the coach is safe, clinical, a replacement for care, or that every crisis is caught', !/\b(is|are) safe\b|clinically (reviewed|tested)|replaces? (a )?(therap|care)|catches? every/i.test(text));
