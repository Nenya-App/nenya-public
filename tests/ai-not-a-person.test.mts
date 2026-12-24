// The chat label and the greeting say the coach is an AI, not a person.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const demo = readFileSync('src/coach/CoachDemo.tsx', 'utf8');
const sealed = readFileSync('src/coach/SealedChat.tsx', 'utf8');
const { AI_NOT_A_PERSON } = await import('../src/lib/coachNotices.ts');
const { greetingText } = await import('../src/lib/siteMessages.ts');

ok('the short label is "AI, not a person"', AI_NOT_A_PERSON === 'AI, not a person');
ok('the greeting says it is an AI and not a person, in its first sentences', /^Hello\. I am an AI, not a person\./.test(greetingText(5)));
ok('the greeting still gives the number of exchanges', /We have 5 exchanges together/.test(greetingText(5)));
ok('every coach label in the conversation says AI, not a person', !/>\s*\{m\.role === 'user' \? 'You' : 'Coach'\}/.test(demo) && !/block text-xs text-muted-foreground">Coach<\/span>/.test(demo) && (demo.match(/Coach \(\{AI_NOT_A_PERSON\}\)/g) ?? []).length >= 2);
ok('the conversation region is named as a conversation with an AI', /aria-label=\{`Conversation with an AI, not a person`\}|aria-label="Conversation with an AI, not a person"/.test(demo) && /aria-label="Conversation with an AI, not a person"/.test(sealed));
ok('the header over the chat says so too, not only the label', /AI, not a person/.test(demo.slice(demo.indexOf("Exchange ${turn} of ${MAX_TURNS}"))));
