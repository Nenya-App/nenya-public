// "Read this page" on the information pages (docs/read-this-page.md): the device's own voice only, off until pressed, stops on leaving. A switch, VITE_PAGE_VOICE=on (staging first).
import { ok } from './helpers.mts';
import { readFileSync } from 'node:fs';
import { collectBlocks, createPageReader, SPEEDS } from '../src/lib/pageReader.ts';

// A small stand-in for the browser's elements: only what the collector reads.
const t = (text: string) => ({ nodeType: 3, textContent: text, childNodes: [] });
const h = (tag: string, attrs: Record<string, string>, ...kids: any[]): any => ({
  nodeType: 1,
  tagName: tag === 'svg' ? 'svg' : tag.toUpperCase(),
  childNodes: kids.map((k) => (typeof k === 'string' ? t(k) : k)),
  getAttribute: (n: string) => attrs[n] ?? null,
});

const page = h('div', {},
  h('nav', {}, h('a', {}, 'Menu link')),
  h('div', {}, h('button', {}, '← Back to Menu'), h('h1', {}, 'Our Terms')),
  h('p', {}, 'We keep ', h('strong', {}, 'nothing'), ' about you.', h('br', {}), 'Truly.'),
  h('svg', {}, h('title', {}, 'A leaf drawing')),
  h('div', { 'aria-hidden': 'true' }, 'decoration'),
  h('div', { 'data-read-skip': '' }, 'Jump to a section'),
  h('ul', {}, h('li', {}, 'One thing'), h('li', {}, 'Another', h('ul', {}, h('li', {}, 'Inside it')))),
  h('table', {}, h('tbody', {}, h('tr', {}, h('th', {}, 'Check'), h('td', {}, 'Result')))),
  h('h3', {}, h('button', {}, 'A section that opens')),
  h('button', {}, h('h4', {}, 'A card'), h('p', {}, 'What it holds.')),
  h('div', {}, 'Loose words in a box.'),
  h('footer', {}, h('p', {}, 'Footer words')),
);
const said = collectBlocks(page).map((b) => b.text);
ok('the page is read in order, headings announced, one piece per paragraph or item', said.join('|') === [
  'Heading: Our Terms', 'We keep nothing about you. Truly.', 'One thing', 'Another', 'Inside it', 'Check, Result',
  'Heading: A section that opens', 'Heading: A card', 'What it holds.', 'Loose words in a box.',
].join('|'));
ok('navigation, buttons, drawings, footers and hidden decoration are not read', !/Menu|leaf|decoration|Jump|Footer/.test(said.join(' ')));
ok('what the page hides is not read', collectBlocks(page, (el: any) => el.tagName === 'UL').every((b) => !/One thing|Inside/.test(b.text)));
ok('each piece knows the element to outline', collectBlocks(page)[1].el.tagName === 'P');

// The reader: one paragraph at a time, pause by stopping and saying the paragraph again.
const queue: any[] = [];
let cancels = 0;
const synth = { speak: (u: any) => { queue.push(u); }, cancel: () => { cancels++; } };
const voice = { name: 'Samantha', localService: true, lang: 'en_US', default: true };
const states: string[] = [];
const at: number[] = [];
let alive = true;
const reader = createPageReader(synth, (text: string) => ({ text, voice: null as unknown, lang: '', rate: 1, onend: null as any, onerror: null as any }), (s, i) => { states.push(s); at.push(i); });
const blocks = [{ text: 'Heading: Nenya', el: {} }, { text: 'Second.', el: {} }, { text: 'Third.', el: {} }];

ok('nothing is said until it is started', queue.length === 0 && reader.state === 'idle');
reader.start(blocks, voice, () => alive);
ok('it says the first paragraph only, in the device voice, with the name said as the owner says it', queue.length === 1 && queue[0].text === 'Heading: Nen-yah' && queue[0].voice === voice && queue[0].lang === 'en-US');
queue[0].onend();
ok('then the next one', queue.at(-1).text === 'Second.' && at.at(-1) === 1);
reader.pause();
const paused = queue.length;
queue.at(-1).onend();
ok('paused: it cancels, and a late "ended" does not move on', reader.state === 'paused' && cancels > 0 && queue.length === paused);
reader.resume();
ok('resume says the same paragraph again', reader.state === 'reading' && queue.at(-1).text === 'Second.');
reader.setRate(1.5);
ok('a new speed starts the paragraph again at that speed', queue.at(-1).rate === 1.5 && queue.at(-1).text === 'Second.');
ok('the speeds offered', SPEEDS.join() === '0.75,1,1.25,1.5');
reader.stop();
const stopped = queue.length;
queue.at(-1).onend();
ok('stop ends it, and nothing more is said', reader.state === 'idle' && queue.length === stopped);
reader.start(blocks, voice, () => alive);
queue.at(-1).onerror();
ok('a voice cancelled from outside (Emergency Exit, the coach) ends the reading', reader.state === 'idle');
reader.start(blocks, voice, () => alive);
alive = false;
const before = queue.length;
queue.at(-1).onend();
ok('a page that has gone is not read on', reader.state === 'idle' && queue.length === before);
alive = true;
reader.start(blocks, voice, () => alive);
for (let i = 0; i < 3; i++) queue.at(-1).onend();
ok('it finishes after the last paragraph', reader.state === 'idle');

const lib = readFileSync('src/lib/pageReader.ts', 'utf8');
ok('nothing is sent or stored', !/fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|\/api\//.test(lib));
ok('only an on-device voice is picked', /pickVoice\(/.test(lib));
ok('it stops when the tab is hidden, the page is left, or the exit is used', /visibilitychange/.test(lib) && /pagehide/.test(lib) && /nenya:leaving/.test(lib));
ok('the highlight does not glide', /behavior: 'instant'/.test(lib) && !/behavior: 'smooth'/.test(lib));
ok('a device with no voice is told so', /cannot be read aloud here/.test(lib));
ok('it warns about talking over a screen reader', /screen reader/.test(lib));
const exit = readFileSync('src/lib/emergencyExit.ts', 'utf8');
ok('Emergency Exit says it is leaving before it cancels the voice', exit.indexOf("new Event('nenya:leaving')") > -1 && exit.indexOf("new Event('nenya:leaving')") < exit.indexOf('speechSynthesis?.cancel'));

const about = readFileSync('src/app/components/AboutNenya.tsx', 'utf8');
ok('every About page sits inside the reader', /<PageVoice>[\s\S]*TermsOfService[\s\S]*<\/PageVoice>/.test(about) && /<PageVoice>[\s\S]*<AboutMenu/.test(about));
ok('it exists only in builds with the switch on', /VITE_PAGE_VOICE === 'on'/.test(readFileSync('src/app/components/PageVoice.tsx', 'utf8')));
const post = readFileSync('scripts/apply-page-voice.mts', 'utf8');
ok('Why Nenya gets the script only with the switch on', /VITE_PAGE_VOICE !== 'on'/.test(post) && /why-nenya\.html/.test(post) && !/read-page\.js/.test(readFileSync('public/why-nenya.html', 'utf8')));
ok('the build runs that step', JSON.parse(readFileSync('package.json', 'utf8')).scripts.build.includes('apply-page-voice'));
ok('dev branch builds have it on', /VITE_PAGE_VOICE = "on"/.test(readFileSync('netlify.toml', 'utf8')));
const { reviewEnv } = await import('../src/lib/envReview.ts');
ok('the switch is listed for review if it appears on production', reviewEnv([{ key: 'VITE_PAGE_VOICE', value: 'on', inProduction: true }]).some((f) => f.key === 'VITE_PAGE_VOICE' && f.level === 'REVIEW'));
ok('the Text size row is not read out', /<div role="group" aria-label="Text size" data-read-skip/.test(readFileSync('src/app/components/TextSizeControl.tsx', 'utf8')));
