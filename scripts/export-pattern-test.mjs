// Writes the questions and invented messages to one JSON file, for a run on another machine. Use: node scripts/export-pattern-test.mjs <examples.json> <out.json> [--all] [--patterns N]
import { writeFileSync } from 'node:fs';
import { patternMessages, patternQuestions } from './pattern-questions.mjs';

const args = process.argv.slice(2);
const [path, out] = args.filter((a) => a.endsWith('.json'));
if (!path || !out) { console.log('Use: node scripts/export-pattern-test.mjs <examples.json> <out.json> [--all] [--patterns N]'); process.exit(2); }
const limit = Number(args[args.indexOf('--patterns') + 1]) || undefined;
const set = patternMessages(path, { all: args.includes('--all'), limit });
writeFileSync(out, JSON.stringify({ questions: patternQuestions(), ...set }));
console.log(`${set.patterns} patterns, ${set.shown.length} messages showing one, ${set.everyday.length} everyday ones.`);
