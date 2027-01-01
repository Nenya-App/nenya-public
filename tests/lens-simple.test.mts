// The simpler lenses: the VITE_LENS_SIMPLE switch (src/lib/lensState.ts, lensSimpleOn; off by default, nothing without the tray) and Pattern's drawings and saved data (src/lib/lensSimple.ts). Keeps nothing.
import { readFileSync } from 'node:fs';
import { lensSimpleOn } from '../src/lib/lensState.ts';
import { buildPatternData, PATTERN_MAIN } from '../src/lib/lensSimple.ts';
import { TAPESTRY_PATTERNS, TAPESTRY_SHAPES } from '../src/lib/lensActivities.ts';
import { shapeById } from '../src/lib/gatewayShapes.ts';
import { ok } from './helpers.mts';

ok('simple lenses are off by default', !lensSimpleOn({}));
ok('they need the tray as well as the switch', !lensSimpleOn({ VITE_LENS_SIMPLE: 'on' }) && lensSimpleOn({ VITE_LENS_SIMPLE: 'on', VITE_LENS_TRAY: 'on' }));

const empty = { shapes: [], clarity: null, depth: null, perspectives: [], description: '', drawing: null };
ok('eight main drawings, each a real drawing with an example', PATTERN_MAIN.length === 8 && PATTERN_MAIN.every((c) => shapeById(c.id)?.label === c.label && c.example.length > 0));
ok('every tapestry word has a drawing', TAPESTRY_PATTERNS.every((w) => !!shapeById(TAPESTRY_SHAPES[w])));
ok('nothing chosen saves nulls and no tapestry', Object.values(buildPatternData(empty, empty, [], undefined)).every((v) => v === null) && !('tapestryLayers' in buildPatternData(empty, empty, [], undefined)));
const old = buildPatternData(empty, empty, [], { currentPatterns: ['Linear'], potentialPatternOther: 'knots' });
ok('words saved by the old page stay', (old.currentPatterns as string[])[0] === 'Linear' && old.potentialPatternOther === 'knots');
ok('layers are saved with their words', buildPatternData(empty, empty, ['Circular'], undefined).tapestryWords === 'base: circular');
const full = buildPatternData(
  { shapes: ['p-web'], clarity: 0, depth: 2, perspectives: ['a'], description: 'now', drawing: 'data:now' },
  { shapes: ['p-spiral'], clarity: 3, depth: 0, perspectives: ['b'], description: 'wish', drawing: 'data:wish' },
  [], undefined);
ok('chosen values are saved under the names the report reads, zero included', JSON.stringify([
  full.currentPatternShapes, full.currentClarity, full.currentDepth, full.currentPerspectives, full.currentDescription, full.currentPatternDrawing,
  full.potentialPatternShapes, full.potentialClarity, full.potentialDepth, full.potentialPerspectives, full.potentialDescription, full.potentialPatternDrawing,
]) === JSON.stringify([['p-web'], 0, 2, ['a'], 'now', 'data:now', ['p-spiral'], 3, 0, ['b'], 'wish', 'data:wish']));

const source = (name: string) => readFileSync(new URL(`../src/app/components/${name}`, import.meta.url), 'utf8');
const picker = source('WordPicker.tsx');
const info = source('TermInfo.tsx');
ok('the word list can show each description in the open, tied to its checkbox', /showDescriptions/.test(picker) && /aria-describedby/.test(picker) && /export function termDescription/.test(info));

const shell = source('ThreeCardLens.tsx');
const grid = source('DrawingChoices.tsx');
ok('three cards with a counter, focus on the heading, and add or put down', /LensCardNav index=\{index\} total=\{3\}/.test(shell) && /heading\.current\?\.focus\(\)/.test(shell) && /<AddToReport/.test(shell));
ok('the cards are Now and Wish, with the opening line on the first only and a count on the last', /'Now'/.test(shell) && /'Wish'/.test(shell) && /index === 0 && <p[^>]*>\{opening\}/.test(shell) && /Card \{index \+ 1\} of 3/.test(shell));
ok('the Wish card starts fresh, not with what was open on Now', /<div key=\{index\}[^>]*>\{card\.body\}/.test(shell));
ok('drawings are checkboxes with the name and example in view', /type="checkbox"/.test(grid) && /<fieldset/.test(grid) && /\{c\.example\}/.test(grid) && /min-h-11/.test(grid) && /prefers-reduced-motion|SHAPE_ANIM_CSS/.test(grid) && /aria-pressed=\{paused\}/.test(grid));
ok('each checkbox is named by its word and described by its example; the picture is hidden from screen readers', /aria-labelledby=\{`\$\{id\}-name`\}/.test(grid) && /aria-describedby=\{`\$\{id\}-about`\}/.test(grid) && /<span aria-hidden /.test(grid) && /--len/.test(grid) && /animatedArt\(/.test(grid));
