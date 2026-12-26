// The writing helper's own screen: one box, one button, one suggestion labelled as written by an AI. No greeting, no replies, no questions about feelings.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const page = readFileSync('src/coach/WritingHelper.tsx', 'utf8');
const app = readFileSync('src/app/App.tsx', 'utf8');
const { askForSuggestion } = await import('../src/lib/helperClient.ts');

ok('one button, worded "Suggest clearer words"', /Suggest clearer words/.test(page) && (page.match(/type="submit"/g) ?? []).length === 1);
ok('the suggestion is labelled "Written by an AI from your words"', /Written by an AI from your words/.test(page));
ok('the suggestion can be edited and copied', /aria-label="Suggested words, which you can change"/.test(page) && /writeText\(suggestion\)/.test(page));
ok('the fill-in-the-blanks builder sits below and starts closed', /useState\(false\);?\s*\n?\s*const human/.test(page) && /<SentenceBuilder\s+open=\{wordsOpen\}/.test(page));
ok('the page holds no greeting, no replies and no question about feelings', !/greetingText|siteMessages|Coach \(|How are you|how do you feel|What are you feeling|\?\s*<\/(p|label|span)>/.test(page.replace(/aria-label="[^"]*"/g, '')));
ok('it never asks for an age', !/\bage\b|birth|over 18/i.test(page));
ok('the crisis checks run on the device before anything is sent', page.indexOf('checkConversation(') > -1 && page.indexOf('checkConversation(') < page.indexOf('askForSuggestion('));
ok('the app shows it, in place of the coach, only when the build says so', /coachShape\(import\.meta\.env, 'VITE_COACH_SHAPE'\) === 'helper'/.test(app) && /<WritingHelper /.test(app));

// The one request: a draft request on the coach route, with only the person's (scrubbed) words, no ticket, no history, no stance.
let sent: any = null;
const fake = (status: number, body: unknown) => (async (_u: any, init: any) => { sent = JSON.parse(init.body); return new Response(JSON.stringify(body), { status }); }) as unknown as typeof fetch;
const S = { color1: '#7a9b9e', color2: '#DAC682' };
const good = await askForSuggestion('my sister told my mom, call me at 612-555-0100', S, null, fake(200, { reply: 'I felt hurt.', draft: true }));
ok('a suggestion comes back as a suggestion', good.kind === 'suggestion' && good.text === 'I felt hurt.');
ok('the request is a draft request carrying only the words, with phone numbers replaced', sent.aid === 'draft' && sent.messages.length === 1 && sent.messages[0].role === 'user' && !/555/.test(sent.messages[0].content) && !('ticket' in sent) && !('stance' in sent));
ok('a "care" answer shows help, not a suggestion', (await askForSuggestion('x', S, null, fake(200, { refused: 'care' }))).kind === 'care');
ok('closed, outside the region and busy are told apart', (await askForSuggestion('x', S, null, fake(503, { error: 'off' }))).kind === 'unavailable' && ((await askForSuggestion('x', S, null, fake(403, { error: 'region' }))) as any).why === 'region' && ((await askForSuggestion('x', S, null, fake(429, {}))) as any).why === 'busy');
