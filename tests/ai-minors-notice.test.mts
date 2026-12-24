// The start screens of the coach each carry the same one-line notice about minors.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const demo = readFileSync('src/coach/CoachDemo.tsx', 'utf8');
const sealed = readFileSync('src/coach/SealedChat.tsx', 'utf8');
const breath = readFileSync('src/coach/BreathFirst.tsx', 'utf8');
const { AI_MINORS_NOTICE } = await import('../src/lib/coachNotices.ts');

ok('the start-screen notice is the exact sentence', AI_MINORS_NOTICE === 'AI chatbots like this one may not be suitable for some minors.');

// Item 2: on every start screen of the coach.
ok('the first coach screen (opened directly) carries the notice', /<AiMinorsNotice/.test(breath));
ok('the mode choice and the service choice carry the notice', /<AiMinorsNotice/.test(readFileSync('src/coach/ModeChooser.tsx', 'utf8')) && /<AiMinorsNotice/.test(readFileSync('src/coach/ProviderChoice.tsx', 'utf8')));
ok('the start of the coach\'s conversation carries the notice, above the terms list', /<AiMinorsNotice/.test(demo) && demo.indexOf('<AiMinorsNotice') < demo.indexOf('13 and older'));
ok('the sealed coach screen carries the notice', /<AiMinorsNotice/.test(sealed));

