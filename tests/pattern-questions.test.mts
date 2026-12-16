// The pattern-noticing test used to compare decision models: which invented messages are sent, and how answers are counted.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ok } from './helpers.mts';
import { patternMessages, patternReport, rankedPicks } from '../scripts/pattern-questions.mjs';
import { FALLACIES } from '../src/lib/fallacyDescriptions.ts';

const dir = mkdtempSync(join(tmpdir(), 'patterns-'));
const path = join(dir, 'examples.json');
writeFileSync(path, JSON.stringify({ ...Object.fromEntries(FALLACIES.map((f) => [f.id.replace(/^fallacy-/, ''), Array.from({ length: 8 }, (_, i) => `${f.id} ${i}`)])), _negatives: Array.from({ length: 129 }, (_, i) => `everyday ${i}`) }));

const full = patternMessages(path);
const some = patternMessages(path, { sample: 10 });
ok('without a sample, everything held out is sent', full.shown.length === FALLACIES.length * 2 && full.everyday.length === 129);
ok('a sample of 10 patterns is 20 messages showing one and 20 everyday ones', some.patterns === 10 && some.shown.length === 20 && some.everyday.length === 20);
ok('the sample is spread over the whole list, not its start', FALLACIES.findIndex((f) => f.id === some.shown.at(-1)!.want) > FALLACIES.length * 0.8);
ok('the everyday sample is spread too', Number(some.everyday.at(-1)!.split(' ')[1]) > 100);
ok('the same sample is picked every time', JSON.stringify(patternMessages(path, { sample: 10 })) === JSON.stringify(some));
rmSync(dir, { recursive: true });

const picks = rankedPicks({ g0: { choice: 'x', probabilities: { x: 0.6 } }, g1: { choice: 'none', probabilities: { none: 0.9 } }, g2: { choice: 'y', probabilities: { y: 0.8 } } });
ok('picks are strongest first and "none" is left out', picks.map((p) => p.id).join() === 'y,x');
const lines = patternReport([{ want: 'x', got: picks }, { want: 'y', got: picks }], [picks, []]).join('\n');
ok('the report counts first place and the top three', lines.includes('Right pattern first: 1/2 (50%); in the top three: 2/2 (100%)'));
ok('the report applies the cut-off', lines.includes('0.90    | 0/2 (0%), 0/2 (0%), 2/2 (100%) | 0/2 (0%)'));
