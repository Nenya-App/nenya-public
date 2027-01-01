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
