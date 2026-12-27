// The writing helper carries the one-line notice about minors (it is open to all ages). The conversational coach's start screens carry the 18-and-over notice instead (tests/coach-ai-notice.test.mts).
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const demo = readFileSync('src/coach/CoachDemo.tsx', 'utf8');
const sealed = readFileSync('src/coach/SealedChat.tsx', 'utf8');
const breath = readFileSync('src/coach/BreathFirst.tsx', 'utf8');
const { AI_MINORS_NOTICE } = await import('../src/lib/coachNotices.ts');

ok('the start-screen notice is the exact sentence', AI_MINORS_NOTICE === 'AI chatbots like this one may not be suitable for some minors.');

// The helper carries it; the conversational coach's screens carry the 18-and-over notice instead.
ok('the writing helper carries the notice', /<AiMinorsNotice/.test(readFileSync('src/coach/WritingHelper.tsx', 'utf8')));
ok('the conversational coach screens no longer carry it (they say 18 and older)', [demo, sealed, breath, readFileSync('src/coach/ModeChooser.tsx', 'utf8'), readFileSync('src/coach/ProviderChoice.tsx', 'utf8')].every((f) => !/<AiMinorsNotice/.test(f) && /<CoachAiNotice/.test(f)));
