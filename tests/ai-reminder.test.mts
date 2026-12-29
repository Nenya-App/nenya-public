// A periodic "this is an AI" reminder in the chat (client-side only: a timer, no server, nothing stored or sent).
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const { AI_REMINDER, AI_REMINDER_INTERVAL_MS, reminderCount } = await import('../src/lib/aiReminder.ts');
const demo = readFileSync('src/coach/CoachDemo.tsx', 'utf8');
const lib = readFileSync('src/lib/aiReminder.ts', 'utf8');

ok('the interval is one hour, the shortest of the intervals the published rules use, so one setting serves everyone', AI_REMINDER_INTERVAL_MS === 60 * 60 * 1000);
ok('the reminder says it is an AI and not a person', /AI, not a person/.test(AI_REMINDER));
ok('none is due before the first hour, one is due at the hour, and one more for each further hour', reminderCount(0) === 0 && reminderCount(AI_REMINDER_INTERVAL_MS - 1) === 0 && reminderCount(AI_REMINDER_INTERVAL_MS) === 1 && reminderCount(2.5 * AI_REMINDER_INTERVAL_MS) === 2);
ok('bad input counts as none', reminderCount(-5) === 0 && reminderCount(Number.NaN) === 0);
ok('the helper makes no request and keeps nothing', !/fetch\(|sendBeacon|localStorage|sessionStorage|document\.cookie/.test(lib));
ok('the chat shows it as a polite status line, driven by the time since the conversation opened', /reminderCount\(/.test(demo) && /role="status"/.test(demo.slice(demo.indexOf('reminderCount('))) && /startedAt/.test(demo));
