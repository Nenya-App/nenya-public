// The simpler lenses: the VITE_LENS_SIMPLE switch (src/lib/lensState.ts, lensSimpleOn; off by default, nothing without the tray) and Pattern's drawings and saved data (src/lib/lensSimple.ts). Keeps nothing.
import { readFileSync } from 'node:fs';
import { lensSimpleOn } from '../src/lib/lensState.ts';
import { buildPatternData, ownDescription, PATTERN_MAIN } from '../src/lib/lensSimple.ts';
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

// The Pattern lens in three cards (SimplePatternLens.tsx), and the page that hands over to it.
const page = source('pages/InsightGatewayPage.tsx');
const lens = source('SimplePatternLens.tsx');
ok('the Pattern page hands over to the simple lens only with the switch, with no intro cards or body map there', /lensSimpleOn\(\) \? \(\s*<SimplePatternLens/.test(page));
ok('the drawing pad is given what is on it now, so Back keeps it', /initialDataUrl=\{now\.drawing\}/.test(lens) && /initialDataUrl=\{wish\.drawing\}/.test(lens));
ok('both drawing grids share one list and one warning', /warnFewerOnce\('insight'\)/.test(lens) && /<FewerWarning/.test(lens));
ok('the description follows the chosen drawings', /useAutoDescription\(ownDescription\(initial, prefix\), \[\.\.\.shapeLabels/.test(lens));
ok('no body map, no pattern word list', !/BodyMap/.test(lens) && !/category="pattern"/.test(lens));
ok('the questions and the opening line are the owner\'s', ['What shape does your thinking have?', 'What shape would you like it to have?', 'Pick any that are close, or none. Imagining works.'].every((t) => lens.includes(t)));
ok('More holds all 24 drawings, both sliders with an example at each end, described perspective words, the pad and own words', /label="More"/.test(lens) && /shapesFor\('pattern'\)/.test(lens) && ['Foggy: a misted window', 'Crystal clear: clean glass', 'Surface: the first thing that comes to mind', 'Profound: turned over many times', 'In your own words'].every((t) => lens.includes(t)) && /showDescriptions/.test(lens) && /<DrawingCanvas/.test(lens));
ok('the tapestry is offered on Now only, with its switch, and saved layers are kept without it', (lens.match(/<TapestryActivity/g) ?? []).length === 1 && /lensTapestryOn\(\) && <TapestryActivity/.test(lens) && /cleanLayers\(initial\?\.tapestryLayers\)/.test(lens) && /buildPatternData\([^;]*layers, saved\)/.test(lens));
ok('the preview uses the chosen drawing and no pattern word', /<LensPreview kind="pattern"[^>]*word=\{null\}[^>]*shapeId=\{side\.shapes\[0\] \?\? null\}/.test(lens));
ok('Edit restores every choice', ['PatternShapes', 'Clarity', 'Depth', 'Perspectives', 'PatternDrawing'].every((k) => lens.includes('initial?.[`${prefix}' + k + '`]')));
ok('the last card says what was chosen, or that nothing was', /Nothing chosen/.test(lens) && /tapestryWords\(layers\)/.test(lens));

// A saved description that only repeats the saved choices was filled in automatically, so Edit lets it follow the choices again.
ok('a description the old page filled from its words is not the person\'s own', ownDescription({ currentPatterns: ['Web-like'], currentPerspectives: ['Abstract'], currentDescription: 'Web-like and abstract.' }, 'current') === '');
ok('nor is one the new page filled from the drawings and perspectives', ownDescription({ potentialPatternShapes: ['p-web', 'p-spiral'], potentialPerspectives: ['Abstract'], potentialDescription: 'Web, spiral and abstract.' }, 'potential') === '' && ownDescription({ currentPatternShapes: ['p-web'], currentPatterns: ['Linear'], currentDescription: 'Web.' }, 'current') === '');
ok('typed text, and choices with a word added, are kept as saved', ownDescription({ currentPatterns: ['Web-like'], currentDescription: 'Like a net that holds.' }, 'current') === 'Like a net that holds.' && ownDescription({ currentPatternShapes: ['p-web'], currentDescription: 'Web and knots.' }, 'current') === 'Web and knots.');
ok('nothing saved gives an empty box', ownDescription(undefined, 'current') === '' && ownDescription({ currentDescription: null }, 'current') === '');
ok('the lens opens its description boxes that way', /useAutoDescription\(ownDescription\(initial, prefix\)/.test(lens));
ok('old-page words come from what the lens opened with, so Remove then Add keeps them', /const \[saved\] = useState\(initial\)/.test(lens) && /saved\?\.\[`\$\{side\.prefix\}Patterns`\]/.test(lens) && !/initial\?\.\[`\$\{side\.prefix\}/.test(lens));

const acts = source('LensActivities.tsx');
ok('the woven picture uses see-through drawings with the switch on', /TAPESTRY_SHAPES\[l\]/.test(acts) && /lensSimpleOn\(\)/.test(acts));
ok('the drawings draw themselves, stop with the pause button, and shrink going up', /animatedArt\(/.test(acts) && /SHAPE_ANIM_CSS/.test(acts) && /shape-paused/.test(acts) && /Math\.max\(22, 100 - i \* 16\)/.test(acts) && /--len/.test(acts));
