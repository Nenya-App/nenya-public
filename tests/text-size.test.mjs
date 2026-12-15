// Text size can be changed on every screen that shows the Terms, before agreeing to them (owner, 2026-12-16: "It's not accessible if they can't be read").
// The first-visit panel (main site, coach, cell) and the About page of the Terms carry Smaller / Larger / Reset, up to 200%, and share the one remembered setting.
import { createServer } from 'vite';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const root = fileURLToPath(new URL('..', import.meta.url));
const store = {};
globalThis.localStorage = {
  get length() { return Object.keys(store).length; },
  key: (i) => Object.keys(store)[i] ?? null,
  getItem: (k) => store[k] ?? null,
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; },
};
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
const require = createRequire(root + 'package.json');
const React = require('react');
const { renderToString } = require('react-dom/server');
const src = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const vite = await createServer({ root, mode: 'test', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const noop = () => {};
const button = (h, name) => h.match(new RegExp(`<button[^>]*>(?:(?!</button>).)*?${name}(?:(?!</button>).)*?</button>`))?.[0] ?? '';

try {
  const size = await vite.ssrLoadModule('/src/lib/textSize.ts');
  ok('the sizes run from 14 to 32, which is 200% of the standard 16', size.TEXT_SIZES.join() === '14,16,18,20,24,28,32' && size.DEFAULT_TEXT_SIZE === 16);
  ok('larger and smaller move one step', size.stepTextSize(16, 1) === 18 && size.stepTextSize(18, 1) === 20 && size.stepTextSize(24, -1) === 20);
  ok('and stop at the ends', size.stepTextSize(32, 1) === 32 && size.stepTextSize(14, -1) === 14);
  ok('a size is said as a percentage of the standard', size.textSizeLabel(32) === '200%' && size.textSizeLabel(16) === '100%' && size.textSizeLabel(20) === '125%');

  const dm = await vite.ssrLoadModule('/src/lib/deviceMemory.ts');
  store['nenya.remember'] = '1';
  store['nenya.prefs'] = '{"textSize":32}';
  ok('a remembered large size is accepted', dm.loadPrefs().textSize === 32);
  store['nenya.prefs'] = '{"textSize":21}';
  ok('a size that is not one of the steps is dropped', dm.loadPrefs().textSize === undefined);
  store['nenya.prefs'] = '{}';
  dm.setTextSize(24);
  ok('one shared setting, remembered while "Remember on this device" is on', dm.getTextSize() === 24 && JSON.parse(store['nenya.prefs']).textSize === 24);
  delete store['nenya.remember'];
  delete store['nenya.prefs'];
  dm.setTextSize(16);
  ok('and not written to the device otherwise', store['nenya.prefs'] === undefined);

  const { TextSizeControl } = await vite.ssrLoadModule('/src/app/components/TextSizeControl.tsx');
  const control = (s) => renderToString(React.createElement(TextSizeControl, { size: s, onChange: noop }));
  let h = control(16);
  ok('the control is a named group of real buttons: Smaller, Larger, Reset', /role="group"[^>]*aria-label="Text size"|aria-label="Text size"[^>]*role="group"/.test(h) && ['Smaller', 'Larger', 'Reset'].every((n) => button(h, n).includes('type="button"')));
  ok('each is at least the 44px touch height (AAA target size)', ['Smaller', 'Larger', 'Reset'].every((n) => button(h, n).includes('min-h-11')));
  ok('the size is shown and announced', /role="status"/.test(h) && /100%/.test(h));
  ok('at the ends the button says it cannot go further but keeps keyboard focus', button(control(32), 'Larger').includes('aria-disabled="true"') && button(control(14), 'Smaller').includes('aria-disabled="true"') && !/ disabled=""/.test(control(32) + control(14)));

  const { default: Onboarding } = await vite.ssrLoadModule('/src/app/components/OnboardingFlow.tsx');
  const technique = { ih: 5000, hi: 0, ex: 5000, ho: 0 };
  const gate = () => renderToString(React.createElement(Onboarding, { technique, onTechniqueChange: noop, onFinish: noop, skipRhythm: true }));
  h = gate();
  const at = h.indexOf('aria-label="Text size"');
  ok('the first-visit panel has the control under its heading, before the Terms and before Agree', at > h.indexOf('id="onboarding-title"') && at < h.indexOf('scroll-container') && at < h.lastIndexOf('Agree, Enter'));
  ok('at the usual sizes the Terms scroll inside the panel, as before', h.includes('max-h-[calc(100dvh-2rem)]') && /scroll-container[^"]*\boverflow-y-auto\b/.test(h));
  ok('on a very short screen (zoomed far in) the panel grows and the page scrolls, so nothing is cut off', h.includes('[@media(max-height:500px)]:max-h-none') && h.includes('[@media(max-height:500px)]:overflow-visible'));
  dm.setTextSize(32);
  h = gate();
  ok('the same at a text size above 18px, where the fixed parts would leave the Terms no room', !h.includes('max-h-[calc(100dvh-2rem)]') && !/scroll-container[^"]*(?<![:\]])\boverflow-y-auto\b/.test(h));
  ok('and the two choices stack, with words that wrap instead of spilling out', /class="grid [^"]*\bgrid-cols-1\b/.test(h) && button(h, 'Agree, Enter').includes('whitespace-normal'));
  const exitRow = (html) => html.match(/<div class="([^"]*)">(?:(?!<div).)*?<div[^>]*aria-label="Emergency exit"/s)?.[1] ?? '';
  ok('in that taller layout the Emergency Exit stays at the foot of the screen, not below the whole Terms', /(^| )sticky( |$)/.test(exitRow(h)) && /(^| )bottom-0( |$)/.test(exitRow(h)) && h.includes('overflow-clip'));
  dm.setTextSize(16);
  h = gate();
  ok('and on a very short screen too', exitRow(h).includes('[@media(max-height:500px)]:sticky') && h.includes('[@media(max-height:500px)]:overflow-clip'));

  const { default: TermsPage } = await vite.ssrLoadModule('/src/app/components/about/TermsOfService.tsx');
  h = renderToString(React.createElement(TermsPage, { onBack: noop }));
  ok('the About page of the Terms has the control above the Terms', h.indexOf('aria-label="Text size"') > -1 && h.indexOf('aria-label="Text size"') < h.indexOf('<h3'));

  const app = src('src/app/App.tsx');
  const coach = src('src/coach/CoachPage.tsx');
  const cell = src('src/cell/CellPage.tsx');
  ok('the main site, the coach and the cell page all use the one setting', [app, coach, cell].every((f) => /useTextSize\(\)/.test(f)) && !/usePref\('textSize'/.test(app + coach));
  const panel = src('src/app/components/AccessibilitySettings.tsx');
  ok('the settings panel offers the same control, applied at once', /<TextSizeControl size=\{textSize\} onChange=\{onTextSizeChange\}/.test(panel) && !/pendingTextSize/.test(panel));
} finally {
  await vite.close();
}
