// The coach is described as a coach, never a companion: in its instructions, the prompt that writes the last part of a conversation, and the page about the lenses.
// (The checks that stop the coach calling itself a companion or friend are separate and stay: src/lib/personaChecks.ts.)
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const files: Array<[string, string]> = [
  ['the coach\'s instructions', 'netlify/functions/coach.mts'],
  ['the prompt that writes the last part of a conversation', 'src/lib/finalSummary.ts'],
  ['the page about the lenses', 'src/app/components/about/SixGateways.tsx'],
  ['the written copy of the coach\'s instructions', 'docs/coach-instructions-v2.1.md'],
];
for (const [what, path] of files) ok(`${what} does not use the word "companion"`, !/companion/i.test(readFileSync(path, 'utf8')), path);

const fn = readFileSync('netlify/functions/coach.mts', 'utf8');
ok('the instructions still say the coach is an AI', /You are the Nenya coach, an AI:/.test(fn) && /You are the Nenya coach, an AI/.test(fn));
ok('the summary prompt calls it an AI coach', /conversation with an AI coach\./.test(readFileSync('src/lib/finalSummary.ts', 'utf8')));
