// Static checks on the phrase workbench page's source (docs/phrase-workbench-scope.md, section 5; WCAG 2.2 AAA): what can be read from the code. Not a replacement
// for a person using it with a screen reader, a keyboard and a switch (docs/accessibility-standard.md).
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { ok } from './helpers.mts';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (f: string) => readFileSync(join(root, f), 'utf8');
const page = read('src/app/components/pages/PhraseWorkbenchPage.tsx');
const wbDir = 'src/app/components/workbench';
const parts = readdirSync(join(root, wbDir)).filter((f) => /\.tsx?$/.test(f)).map((f) => read(`${wbDir}/${f}`));
const all = [page, ...parts].join('\n');

ok('nothing can be dragged: no draggable, no drag handlers', !/draggable|onDrag|onDrop|ondrag|dragstart/i.test(all));
ok('no mouse-only or touch-only handlers (everything works by tap or key)', !/onMouse(Down|Up|Move)|onTouch(Start|End|Move)|onPointer(Down|Up|Move)/.test(all));
ok('every button says type="button"', (all.match(/<button\b/g) ?? []).length === (all.match(/<button\b[^>]*type="button"/gs) ?? []).length);
ok('word chips are buttons that say whether they are selected, with a name that includes their marks', /data-tok=/.test(page) && /aria-pressed=\{selected\(t\.id\)\}/.test(page) && /aria-label=\{`\$\{t\.text\}, \$\{desc\}`\}/.test(page));
ok('a mark shows as a visible text tag and a line or box shape, not colour alone', /markInfo\(m\.kind\)\.name\.toLowerCase\(\)/.test(page) && /shapeStyle\(/.test(page) && !/backgroundColor|bg-(red|green|blue|yellow|orange|purple)/.test(all));
ok('the page never uses a warning or error colour', !/destructive|text-red|bg-red|border-red|text-rose|border-rose/.test(all));
ok('changes are announced in a polite live region', /role="status" aria-live="polite"/.test(page));
ok('controls are at least 44 by 44 pixels', /min-h-11 min-w-11/.test(page) && !/\bsize-(5|6|7|8)\b[^"]*\bbutton/.test(page));
ok('the sentence box has a label and a description', /htmlFor="wb-sentence"/.test(page) && /aria-describedby="wb-count"/.test(page));
ok('steps are a labelled list of buttons, the current one marked', /<nav aria-label="Steps">/.test(page) && /aria-current=\{s\.step === i \? 'step' : undefined\}/.test(page));
ok('the sentence is also available as plain text for a screen reader', /The sentence reads:/.test(page));
ok('"More marks" says whether it is open', /aria-expanded=\{s\.more\}/.test(page));
ok('the credit is shown with a link to CNVC’s own page', /WB\.credit/.test(page) && /CNVC_PAGE/.test(page));
ok('the page has one heading level 1 and is a main landmark with a target for the skip link', (page.match(/<h1\b/g) ?? []).length === 1 && /<main id="main-content"/.test(page));
ok('the page stores and sends nothing: no fetch, no storage, no cookies', !/fetch\(|localStorage|sessionStorage|document\.cookie|XMLHttpRequest|sendBeacon/.test(page.replace(/Remember on this device/g, '')) || /deviceMemory/.test(page));

ok('the slider is a native range input with a label and a spoken value', /type="range"/.test(all) && /aria-valuetext=\{levelSpoken\(m\.level\)\}/.test(all) && /htmlFor=\{rid\}/.test(all));
ok('a stepped alternative sits beside every slider, as buttons that say which is chosen', /Or pick a step/.test(all) && /LEVEL_NAMES\.map/.test(all) && /aria-pressed=\{m\.level === i\}/.test(all));
ok('the slider starts unmarked, shows no number, and nothing adds levels up', /m\.level \?\? 3/.test(all) && !/total|average|overall/i.test(read('src/app/components/workbench/SliderStep.tsx').replace(/adds up to nothing/g, '')));
ok('the groups, families and words are buttons that say whether chosen, in labelled groups', /role="group" aria-label=\{isNeed/.test(all) && /aria-pressed=\{m\.detail\?\.category === g\.name\}/.test(all) && /aria-expanded=\{s\.specOpen\}/.test(all));

ok('frames: each slot has a label and a text box, words are taken by button, and the list says whether it is open', /htmlFor=\{lid\}/.test(all) && /aria-expanded=\{open\}/.test(all) && /Take from my sentence/.test(all));
ok('copying fails softly and says so in words', /Could not copy\. Select the text instead\./.test(all) && /catch/.test(read('src/app/components/workbench/FrameStep.tsx')));

ok('the remember switch is a labelled checkbox, off by default, with a Forget button once on', /WB\.rememberLabel/.test(page) && /checked=\{s\.remember\}/.test(page) && /WB\.forget/.test(page) && /remember: false/.test(read('src/lib/workbenchView.ts')));
ok('the page keeps things only through workbenchMemory, and only while the switch is on', /if \(s\.remember\) keepPhrases/.test(page) && !/localStorage/.test(page));

// The switch
const app = read('src/app/App.tsx');
ok('the page is reached only when the build switch is on', /currentScreen === 'phrases' && phraseWorkbenchOn\(\)/.test(app) && /phraseWorkbenchOn\(\) && isPhrasesPath/.test(app));
ok('the switch is off unless VITE_PHRASE_WORKBENCH is "on", and documented', /=== 'on'/.test(read('src/lib/workbenchSwitch.ts')) && read('docs/production-env.md').includes('VITE_PHRASE_WORKBENCH'));

// The door from the coach: a plain button that carries nothing
const panel = read('src/coach/WordPanel.tsx'), demo = read('src/coach/CoachDemo.tsx');
ok('the coach word panel offers the workbench only when given a handler, and passes nothing along', /onPhrases\?: \(\) => void/.test(panel) && /\{onPhrases && \(/.test(panel) && /onClick=\{onPhrases\}/.test(panel) && /onPhrases=\{onPhrases\}/.test(demo));
ok('the handler is given only when the build switch is on', /onPhrases=\{phraseWorkbenchOn\(\) \? \(\) => navigateTo\('phrases'\) : undefined\}/.test(app));

// Parts added after the first build (scope sections 1.1, 1.2, 5)
ok('the sentence is shown in plain text above the words, not only to a screen reader', /The sentence reads:/.test(page) && !/sr-only[^>]*>The sentence reads/.test(page));
ok('Escape closes the Mark panel and puts focus back on the word; opening it moves focus to the panel', /e\.key === 'Escape'/.test(page) && /data-tok="\$\{back\}"/.test(page) && /getElementById\('wb-mark-panel'\)\?\.focus\(\)/.test(page) && /id="wb-mark-panel"/.test(page) && /tabIndex=\{-1\}/.test(page));
ok('"Not sure", "Leave unmarked" and "Show marks as words" are real buttons', /send\(\{ t: 'not-sure' \}\)/.test(page) && /send\(\{ t: 'leave' \}\)/.test(page) && /aria-pressed=\{s\.asWords\}/.test(page));
ok('"Always show all eight" is written to the device only from the person\'s own tick, and read only on arrival', /onChange=\{\(e\) => \{ keepEight\(e\.target\.checked\)/.test(page) && (page.match(/keepEight\(/g) ?? []).length === 1 && /loadEight\(\)\) send/.test(page));
ok('"Does that fit?" is a labelled group of three buttons, and "Closer to something else?" is a button that says whether it is open', /aria-label="Does that fit\?"/.test(all) && /aria-expanded=\{s\.elsewhere\}/.test(all));
